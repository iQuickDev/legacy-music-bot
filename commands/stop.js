const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'stop',
    description: 'Stop the music and clear the queue',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ No Music Session')
                .setDescription('There is no active music session!');
            return interaction.reply({ embeds: [embed] });
        }

        queue.clear();
        queue.skip();
        
        if (queue.connection) {
            queue.connection.destroy();
        }
        
        client.queues.delete(interaction.guild.id);
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('⏹️ Music Stopped')
            .setDescription('Music has been stopped and queue cleared!')
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};