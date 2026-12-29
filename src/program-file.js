'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');

/** SHA-256 of the script that was started. Useful once the bot is bundled in a single file. */
function programHash() {
  return crypto.createHash('sha256').update(fs.readFileSync(process.argv[1])).digest('hex');
}

module.exports = { programHash };
