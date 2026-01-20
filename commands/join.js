const { EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, VoiceConnectionStatus, entersState } = require('@discordjs/voice');
const { MusicQueue } = require('../utils/music');

// Helper function to rejoin voice channel
async function rejoinChannel(interaction, client) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) return false;

    let queue = client.queues.get(interaction.guild.id);
    if (!queue) {
        queue = new MusicQueue(interaction.channel, voiceChannel);
        client.queues.set(interaction.guild.id, queue);
    } else {
        queue.voiceChannel = voiceChannel;
    }

    try {
        queue.connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: interaction.guild.id,
            adapterCreator: interaction.guild.voiceAdapterCreator
        });

        // If the connection errors, pause playback but keep the queue so users can rejoin and resume
        queue.connection.on('error', (err) => {
            console.error('Voice connection error:', err);
            try { queue.player.pause(); } catch (e) {}
            try { queue.connection.destroy(); } catch (e) {}
            queue.connection = null;
            queue.textChannel.send({ embeds: [new EmbedBuilder().setColor('#FF0000').setTitle('❌ Voice Error').setDescription('A voice connection error occurred — playback paused. Use /join to reconnect and resume.')] });
        });

        // Handle disconnects (for example when the bot is kicked): pause playback and keep the queue
        queue.connection.on('stateChange', (oldState, newState) => {
            const { status } = newState;
            if (status === VoiceConnectionStatus.Disconnected) {
                // Try to reconnect briefly; if it fails, assume we've been removed and pause
                (async () => {
                    try {
                        await Promise.race([
                            entersState(queue.connection, VoiceConnectionStatus.Signalling, 5000),
                            entersState(queue.connection, VoiceConnectionStatus.Connecting, 5000)
                        ]);
                        // Reconnected successfully
                    } catch (e) {
                        console.log('Disconnected from voice - pausing playback and retaining queue');
                        try { queue.player.pause(); } catch (err) {}
                        try { queue.connection.destroy(); } catch (err) {}
                        queue.connection = null;
                        queue.textChannel.send({ embeds: [new EmbedBuilder().setColor('#FFAA00').setTitle('⏸️ Paused').setDescription('I was disconnected from the voice channel — playback paused. Use /join to make me rejoin and resume.')] });
                    }
                })();
            }
            if (status === VoiceConnectionStatus.Destroyed) {
                // Connection fully destroyed; ensure we don't delete the queue so playback can be resumed after rejoin
                try { queue.player.pause(); } catch (err) {}
                queue.connection = null;
            }
        });

        await entersState(queue.connection, VoiceConnectionStatus.Ready, 30000);
        // Ensure the existing player is subscribed so paused playback can resume
        try {
            if (queue.player) queue.connection.subscribe(queue.player);
        } catch (e) {}
        return true;
    } catch (error) {
        console.error('Failed to rejoin voice channel:', error);
        return false;
    }
}

module.exports = {
    name: 'join',
    description: 'Make the bot join your voice channel',
    rejoinChannel, // Export the helper function
    async execute(interaction, args, client) {
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Error')
                .setDescription('You need to be in a voice channel for me to join!');
            if (interaction.replied || interaction.deferred) return interaction.followUp({ embeds: [embed], flags: 64 });
            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        let queue = client.queues.get(interaction.guild.id);
        if (!queue) {
            queue = new MusicQueue(interaction.channel, voiceChannel);
            client.queues.set(interaction.guild.id, queue);
        } else {
            queue.voiceChannel = voiceChannel;
        }

        try {
            queue.connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: interaction.guild.id,
                adapterCreator: interaction.guild.voiceAdapterCreator
            });

            // If the connection errors, pause playback but keep the queue so users can rejoin and resume
            queue.connection.on('error', (err) => {
                console.error('Voice connection error:', err);
                try { queue.player.pause(); } catch (e) {}
                try { queue.connection.destroy(); } catch (e) {}
                queue.connection = null;
                queue.textChannel.send({ embeds: [new EmbedBuilder().setColor('#FF0000').setTitle('❌ Voice Error').setDescription('A voice connection error occurred — playback paused. Use /join to reconnect and resume.')] });
            });

            // Handle disconnects (for example when the bot is kicked): pause playback and keep the queue
            queue.connection.on('stateChange', (oldState, newState) => {
                const { status } = newState;
                if (status === VoiceConnectionStatus.Disconnected) {
                    (async () => {
                        try {
                            await Promise.race([
                                entersState(queue.connection, VoiceConnectionStatus.Signalling, 5000),
                                entersState(queue.connection, VoiceConnectionStatus.Connecting, 5000)
                            ]);
                        } catch (e) {
                            console.log('Disconnected from voice - pausing playback and retaining queue');
                            try { queue.player.pause(); } catch (err) {}
                            try { queue.connection.destroy(); } catch (err) {}
                            queue.connection = null;
                            queue.textChannel.send({ embeds: [new EmbedBuilder().setColor('#FFAA00').setTitle('⏸️ Paused').setDescription('I was disconnected from the voice channel — playback paused. Use /join to make me rejoin and resume.')] });
                        }
                    })();
                }
                if (status === VoiceConnectionStatus.Destroyed) {
                    try { queue.player.pause(); } catch (err) {}
                    queue.connection = null;
                }
            });


            await entersState(queue.connection, VoiceConnectionStatus.Ready, 30000);
            // Subscribe the existing player so paused playback can resume when requested
            try {
                if (queue.player) queue.connection.subscribe(queue.player);
            } catch (e) {}

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ Joined Voice Channel')
                .setDescription(`Joined **${voiceChannel.name}**`)
                .setTimestamp();

            if (interaction.replied || interaction.deferred) return interaction.followUp({ embeds: [embed], flags: 64 });
            return interaction.reply({ embeds: [embed], flags: 64 });
        } catch (error) {
            console.error('Failed to join voice channel:', error);
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Connection Error')
                .setDescription('Failed to join the voice channel. Please try again.');
            if (interaction.replied || interaction.deferred) return interaction.followUp({ embeds: [embed], flags: 64 });
            return interaction.reply({ embeds: [embed], flags: 64 });
        }
    }
};
