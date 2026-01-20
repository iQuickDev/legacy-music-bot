const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'pause',
    description: 'Pause the current song',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue || !queue.playing) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Nothing Playing')
                .setDescription('There is no music currently playing!');
            return interaction.reply({ embeds: [embed] });
        }

        queue.pause();
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('⏸️ Music Paused')
            .setDescription(`**${queue.currentSong.title}** has been paused`)
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};