const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'help',
    description: 'Show all available commands',
    async execute(interaction, args, client) {
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('🎵 Legacy Music Bot - Commands')
            .setDescription('Here are all the available slash commands:')
            .addFields(
                {
                    name: '🎵 Music Commands',
                    value: `\`/play <url>\` - Play music from YouTube URL\n` +
                           `/pause\` - Pause the current song\n` +
                           `/resume\` - Resume the paused song\n` +
                           `/skip\` - Skip the current song\n` +
                           `/stop\` - Stop music and clear queue\n` +
                           `/volume <0-${config.maxVolume}>\` - Set or check volume`,
                    inline: false
                },
                {
                    name: '📋 Queue Commands',
                    value: `/queue\` - Show the current queue\n` +
                           `/shuffle\` - Shuffle the queue\n` +
                           `/clear\` - Clear the queue`,
                    inline: false
                },
                {
                    name: '⚙️ Other',
                    value: `/help\` - Show this help message`,
                    inline: false
                }
            )
            .setFooter({ text: 'Legacy Music Bot | Made with ❤️' })
            .setTimestamp();

        interaction.reply({ embeds: [embed] });
    }
};