import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('publish workflow uses public repo1.maven.org checks instead of forbidden internal Sonatype browse endpoints', () => {
  const publishYml = fs.readFileSync(path.join(root, '.github', 'workflows', 'publish.yml'), 'utf8');

  assert.doesNotMatch(
    publishYml,
    /central\.sonatype\.com\/api\/internal\/browse/,
    'publish.yml must not query central.sonatype.com/api/internal/browse (returns HTTP 403)',
  );

  for (const artifact of ['an5-adapters-java', 'an5-adapters-kotlin']) {
    assert.ok(
      publishYml.includes(`https://repo1.maven.org/maven2/io/github/an5orm/${artifact}/$version/${artifact}-$version.jar`),
      `publish.yml should check ${artifact} availability via repo1.maven.org`,
    );
  }
});
