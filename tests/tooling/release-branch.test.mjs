import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
	chmodSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test from 'node:test';

// Observed on GitHub PR #4, independently of the workflow's branch filters.
const generatedBranch =
	'release-please--branches--main--components--colors-for-folders-files-and-tabs';

/** Read the checked-in workflow named file; these checks do not contact GitHub. */
function workflow(file) {
	return readFileSync(
		new URL(`../../.github/workflows/${file}`, import.meta.url),
		'utf8',
	);
}

/** Return the shell script of the release-please.yml step that finds the PR. */
function discoveryScript() {
	const step = workflow('release-please.yml')
		.split(/^ {6}- /m)
		.find((source) => source.includes('id: release-pr\n'));
	const script = step?.split(/^ {8}run: \|\n/m)[1];
	assert.ok(script, 'The discovery step must have a run script.');
	return script.replace(/^ {10}/gm, '');
}

/**
 * Run the discovery step as GitHub does, with stub gh and sleep commands.
 *
 * lookups holds the branch each gh call prints, in order; later calls print
 * nothing. The --jq filter itself is not evaluated.
 */
function discover({ prsCreated, lookups }) {
	const dir = mkdtempSync(join(tmpdir(), 'release-discovery-'));
	const file = (name) => join(dir, name);
	try {
		writeFileSync(file('lookups'), lookups.map((b) => `${b}\n`).join(''));
		writeFileSync(file('calls'), '');
		writeFileSync(file('output'), '');
		writeFileSync(
			file('gh'),
			`#!/usr/bin/env bash
echo call >> "$STUB_DIR/calls"
sed -n "$(wc -l < "$STUB_DIR/calls")p" "$STUB_DIR/lookups"
`,
		);
		writeFileSync(file('sleep'), '#!/usr/bin/env bash\n');
		chmodSync(file('gh'), 0o755);
		chmodSync(file('sleep'), 0o755);
		writeFileSync(file('step.sh'), discoveryScript());

		const { status, stdout, stderr } = spawnSync(
			'bash',
			['-e', file('step.sh')],
			{
				encoding: 'utf8',
				timeout: 10_000,
				env: {
					...process.env,
					PATH: `${dir}${delimiter}${process.env.PATH}`,
					STUB_DIR: dir,
					GITHUB_OUTPUT: file('output'),
					PRS_CREATED: prsCreated,
				},
			},
		);
		return {
			status,
			log: stdout + stderr,
			output: readFileSync(file('output'), 'utf8'),
			calls: readFileSync(file('calls'), 'utf8').split('\n').length - 1,
		};
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

test('release preparation discovers the component branch generated for PR #4', () => {
	const source = workflow('release-please.yml');
	const head = source.match(/--head\s+([\w-]+)/)?.[1];
	assert.equal(
		head,
		generatedBranch,
		'The discovery filter must find the generated release PR.',
	);
});

test('discovery avoids the delayed search index behind gh --label', () => {
	const commands = discoveryScript().replace(/^\s*#.*$/gm, '');
	assert.doesNotMatch(commands, /--label|--search/);
	assert.match(commands, /\.name == "autorelease: pending"/);
});

test('discovery finds an open release PR without waiting', () => {
	for (const prsCreated of ['true', 'false']) {
		const result = discover({ prsCreated, lookups: [generatedBranch] });
		assert.equal(result.status, 0, result.log);
		assert.equal(result.output, `branch=${generatedBranch}\n`);
		assert.equal(result.calls, 1);
	}
});

test('discovery retries when a new release PR is not visible yet', () => {
	const result = discover({
		prsCreated: 'true',
		lookups: ['', '', generatedBranch],
	});
	assert.equal(result.status, 0, result.log);
	assert.equal(result.output, `branch=${generatedBranch}\n`);
	assert.equal(result.calls, 3);
});

test('discovery fails when a new release PR never becomes visible', () => {
	const result = discover({ prsCreated: 'true', lookups: [] });
	assert.equal(result.status, 1, result.log);
	assert.match(result.log, /::error::.*release PR/);
	assert.equal(result.output, '');
});

test('discovery succeeds without a branch when nothing needs a release', () => {
	const result = discover({ prsCreated: 'false', lookups: [] });
	assert.equal(result.status, 0, result.log);
	assert.equal(result.output, 'branch=\n');
	assert.equal(result.calls, 1);
});

test('merged release PRs pass the publication branch guard', () => {
	const source = workflow('release.yml');
	const head = source.match(
		/github\.event\.pull_request\.head\.ref == '([^']+)'/,
	)?.[1];
	assert.equal(
		head,
		generatedBranch,
		'The generated release branch must be eligible for publication.',
	);
});

test('published release PRs pass the label-recovery branch guard', () => {
	const source = workflow('release.yml');
	const head = source.match(/\.head\.ref == "([^"]+)"/)?.[1];
	assert.equal(
		head,
		generatedBranch,
		'Label recovery must find the same release PR after publication.',
	);
});
