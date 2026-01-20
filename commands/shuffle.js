const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'shuffle',
    description: 'Shuffle the current queue',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue || queue.songs.length < 2) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Cannot Shuffle')
                .setDescription('Need at least 2 songs in queue to shuffle!');
            return interaction.reply({ embeds: [embed] });
        }

        queue.shuffle();
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('🔀 Queue Shuffled')
            .setDescription(`Shuffled **${queue.songs.length}** songs in the queue!`)
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};