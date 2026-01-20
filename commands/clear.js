const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'clear',
    description: 'Clear the music queue',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue || queue.songs.length === 0) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Empty Queue')
                .setDescription('The queue is already empty!');
            return interaction.reply({ embeds: [embed] });
        }

        const clearedCount = queue.songs.length;
        queue.clear();
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('🗑️ Queue Cleared')
            .setDescription(`Cleared **${clearedCount}** songs from the queue!`)
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};