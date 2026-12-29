'use strict';

// node src/index.js --hash   prints the hash to approve in console > App settings > Program hash

const { Client, Events, GatewayIntentBits, MessageFlags, SlashCommandBuilder } = require('discord.js');
const config = require('./config');
const { CCLicensesClient } = require('./cclicenses');
const { LicenseGuard } = require('./guard');
const { hardwareId } = require('./hardware');
const { programHash } = require('./program-file');

const commands = {
  ping: {
    definition: new SlashCommandBuilder().setName('ping').setDescription('Checks that the bot is working'),
    run: (interaction) => interaction.reply('Pong!'),
  },
  license: {
    definition: new SlashCommandBuilder().setName('license').setDescription('Shows when the license of this bot ends').setDefaultMemberPermissions(0n),
    run: (interaction, { guard }) => interaction.reply({ content: `The license is active until <t:${Math.floor(guard.expiresAt / 1000)}:F>.`, flags: MessageFlags.Ephemeral }),
  },
};

async function main() {
  if (process.argv.includes('--hash')) return console.log(programHash());
  const { DISCORD_TOKEN, LICENSE_KEY } = process.env;
  if (!LICENSE_KEY || !DISCORD_TOKEN) throw new Error('Set LICENSE_KEY and DISCORD_TOKEN in the .env file.');

  const bot = new Client({ intents: [GatewayIntentBits.Guilds] });
  const guard = new LicenseGuard({
    client: new CCLicensesClient(config),
    key: LICENSE_KEY.trim(),
    hwid: hardwareId(config.appName),
    version: config.version,
    programHash: programHash(),
    onLost: async (reason) => {
      console.error(`License stopped: ${reason}`);
      await bot.destroy();
      process.exit(1);
    },
  });

  // The license is checked before connecting to Discord.
  await guard.start(config.checkEvery);
  console.log(`License active until ${guard.expiresAt.toLocaleString()}`);

  bot.once(Events.ClientReady, async (ready) => {
    await ready.application.commands.set(Object.values(commands).map((command) => command.definition));
    console.log(`Signed in to Discord as ${ready.user.tag}`);
  });
  bot.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    try {
      await commands[interaction.commandName]?.run(interaction, { guard });
    } catch (error) {
      console.error(error);
    }
  });
  await bot.login(DISCORD_TOKEN);
}

main().catch((error) => {
  console.error(`The bot was not started: ${error.message}`);
  process.exit(1);
});
