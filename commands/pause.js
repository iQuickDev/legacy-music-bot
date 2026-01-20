const { EmbedBuilder } = require('discord.js');
const { VoiceConnectionStatus } = require('@discordjs/voice');
const { rejoinChannel } = require('./join');
const config = require('../config/config.json');

module.exports = {
    name: 'pause',
    description: 'Pause the current song',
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
        
        if (!queue || !queue.playing) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Nothing Playing')
                .setDescription('There is no music currently playing!');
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

        queue.pause();
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('⏸️ Music Paused')
            .setDescription(`**${queue.currentSong.title}** has been paused`)
            .setTimestamp();
            
        interaction.reply({ embeds: [embed] });
    }
};