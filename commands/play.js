const { EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, VoiceConnectionStatus, entersState } = require('@discordjs/voice');
const { MusicQueue, getVideoInfo } = require('../utils/music');
const fs = require('fs');
const path = require('path');
const config = require('../config/config.json');

module.exports = {
    name: 'play',
    description: 'Play music from YouTube URL or file attachment',
    async execute(interaction, args, client) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Error')
                .setDescription('You need to be in a voice channel to play music!');
            return interaction.reply({ embeds: [embed] });
        }

        let queue = client.queues.get(interaction.guild.id);
        if (!queue) {
            queue = new MusicQueue(interaction.channel, voiceChannel);
            client.queues.set(interaction.guild.id, queue);
            
            try {
                queue.connection = joinVoiceChannel({
                    channelId: voiceChannel.id,
                    guildId: interaction.guild.id,
                    adapterCreator: interaction.guild.voiceAdapterCreator,
                });
                // handle connection networking errors to avoid uncaught exceptions
                queue.connection.on('error', (err) => {
                    console.error('Voice connection error:', err);
                    try { queue.connection.destroy(); } catch (e) {}
                    client.queues.delete(interaction.guild.id);
                    const errEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('❌ Voice Error')
                        .setDescription('A voice connection error occurred. Leaving the channel.');
                    queue.textChannel.send({ embeds: [errEmbed] });
                });
                
                await entersState(queue.connection, VoiceConnectionStatus.Ready, 30000);
            } catch (error) {
                console.error('Failed to join voice channel:', error);
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('❌ Connection Error')
                    .setDescription('Failed to join the voice channel. Please try again.');
                return interaction.reply({ embeds: [embed] });
            }
        }

        const query = args[0];
        if (!query) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Error')
                .setDescription('Please provide a YouTube URL!');
            return interaction.reply({ embeds: [embed] });
        }

        try {
            let songInfo;
            try {
                songInfo = await getVideoInfo(query);
            } catch (infoErr) {
                console.warn('getVideoInfo failed, proceeding with fallback streaming:', infoErr.message);
                songInfo = {
                    title: 'Unknown title',
                    url: query,
                    duration: 0,
                    thumbnail: null,
                    type: 'youtube',
                    source: 'unknown'
                };
            }
            const song = {
                ...songInfo,
                requester: interaction.user
            };

            if (queue.playing) {
                queue.addSong(song);
                const embed = new EmbedBuilder()
                    .setColor(config.embedColor)
                    .setTitle('📋 Added to Queue')
                    .setDescription(`**${song.title}**`)
                    .addFields(
                        { name: '👤 Requested by', value: interaction.user.toString(), inline: true },
                        { name: '📍 Position', value: `${queue.songs.length}`, inline: true }
                    )
                    .setThumbnail(song.thumbnail)
                    .setTimestamp();
                return interaction.reply({ embeds: [embed] });
            } else {
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ content: '🎵 Starting playback...', flags: 64 });
                } else {
                    await interaction.reply({ content: '🎵 Starting playback...', flags: 64 });
                }
                return queue.play(song);
            }

        } catch (error) {
            console.error(error);
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Error')
                .setDescription(error.message || 'Failed to play the requested song');
            if (interaction.replied || interaction.deferred) {
                return interaction.followUp({ embeds: [embed], flags: 64 });
            }
            return interaction.reply({ embeds: [embed], flags: 64 });
        }
    }
};