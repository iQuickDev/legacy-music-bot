const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'resume',
    description: 'Resume the paused song',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue || !queue.currentSong) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Nothing to Resume')
                .setDescription('There is no paused music to resume!');
            return interaction.reply({ embeds: [embed] });
        }

        queue.resume();
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('▶️ Music Resumed')
            .setDescription(`**${queue.currentSong.title}** has been resumed`)
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};