const { EmbedBuilder } = require('discord.js');
const { VoiceConnectionStatus } = require('@discordjs/voice');
const { rejoinChannel } = require('./join');
const config = require('../config/config.json');

module.exports = {
    name: 'resume',
    description: 'Resume the paused song',
    async execute(interaction, args, client) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Error')
                .setDescription('You need to be in a voice channel!');
            return interaction.reply({ embeds: [embed] });
        }

        let queue = client.queues.get(interaction.guild.id);
        
        if (!queue || !queue.currentSong) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Nothing to Resume')
                .setDescription('There is no paused music to resume!');
            return interaction.reply({ embeds: [embed] });
        }

        // Rejoin if not connected
        if (!queue.connection || queue.connection.state.status === VoiceConnectionStatus.Destroyed) {
            if (!(await rejoinChannel(interaction, client))) {
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('❌ Connection Error')
                    .setDescription('Failed to rejoin the voice channel.');
                return interaction.reply({ embeds: [embed] });
            }
            queue = client.queues.get(interaction.guild.id);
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