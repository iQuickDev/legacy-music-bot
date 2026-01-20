const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.json');

module.exports = {
    name: 'volume',
    description: 'Set or check the volume (0-1000)',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ No Music Session')
                .setDescription('There is no active music session!');
            return interaction.reply({ embeds: [embed] });
        }

        if (!args[0]) {
            const embed = new EmbedBuilder()
                .setColor(config.embedColor)
                .setTitle('🔊 Current Volume')
                .setDescription(`Volume is set to **${queue.volume}%**`)
                .setTimestamp();
            return interaction.reply({ embeds: [embed] });
        }

        const volume = parseInt(args[0]);
        
        if (isNaN(volume) || volume < 0 || volume > config.maxVolume) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Invalid Volume')
                .setDescription(`Please provide a volume between 0 and ${config.maxVolume}!`);
            return interaction.reply({ embeds: [embed] });
        }

        queue.setVolume(volume);
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('🔊 Volume Changed')
            .setDescription(`Volume set to **${volume}%**`)
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};