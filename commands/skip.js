const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'skip',
    description: 'Skip the current song',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue || !queue.playing) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Nothing Playing')
                .setDescription('There is no music currently playing!');
            return interaction.reply({ embeds: [embed] });
        }

        const skippedSong = queue.currentSong;
        queue.skip();
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('⏭️ Song Skipped')
            .setDescription(`**${skippedSong.title}** has been skipped`)
            .addFields(
                { name: '📋 Next', value: queue.songs.length > 0 ? `**${queue.songs[0].title}**` : 'Queue is empty', inline: false }
            )
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};