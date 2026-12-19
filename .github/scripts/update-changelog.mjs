// Renames the "# Unreleased" heading in CHANGELOG.md to the given version.
// Usage: node .github/scripts/update-changelog.mjs <version> [changelog-path]
//        node .github/scripts/update-changelog.mjs --check [changelog-path]   (only validates, writes nothing)
// Fails if the section is missing or empty, so a release never ships without notes.
import { readFileSync, writeFileSync } from 'node:fs';

const [arg, file = 'CHANGELOG.md'] = process.argv.slice(2);
const checkOnly = arg === '--check';

if (!checkOnly && !/^\d+\.\d+\.\d+$/.test(arg ?? '')) {
  console.error('Usage: update-changelog.mjs <major.minor.patch>|--check [changelog-path]');
  process.exit(2);
}

const text = readFileSync(file, 'utf8');
const heading = /^# Unreleased[ \t]*$/m.exec(text);

if (!heading) {
  console.error(`No "# Unreleased" section found in ${file}. Add the changes to release first.`);
  process.exit(1);
}

const body = text.slice(heading.index + heading[0].length);
const nextHeading = body.search(/^# /m);
const section = nextHeading === -1 ? body : body.slice(0, nextHeading);

if (section.trim() === '') {
  console.error(`The "# Unreleased" section in ${file} is empty.`);
  process.exit(1);
}

if (checkOnly) {
  console.log(`"# Unreleased" in ${file} has changes to release`);
} else {
  // Only the heading line is replaced, so the file's line endings stay untouched.
  writeFileSync(file, text.slice(0, heading.index) + `# ${arg}` + text.slice(heading.index + heading[0].length));
  console.log(`Renamed "# Unreleased" to "# ${arg}" in ${file}`);
}
