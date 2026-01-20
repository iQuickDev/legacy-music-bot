const { createAudioPlayer, createAudioResource, AudioPlayerStatus, VoiceConnectionStatus, entersState } = require('@discordjs/voice');
const { EmbedBuilder } = require('discord.js');
const play = require('play-dl');
const { YtDlp } = require('ytdlp-nodejs');
const ytdlp = new YtDlp();
const fs = require('fs');
const os = require('os');
const path = require('path');
const config = require('../config/config.json');

class MusicQueue {
    constructor(textChannel, voiceChannel) {
        this.textChannel = textChannel;
        this.voiceChannel = voiceChannel;
        this.connection = null;
        this.player = createAudioPlayer();
        this.songs = [];
        this.volume = config.defaultVolume;
        this.playing = false;
        this.currentSong = null;
        
        this.player.on(AudioPlayerStatus.Idle, () => {
            const prev = this.currentSong;
            this.playNext();
            if (prev && prev._tempFile) {
                fs.unlink(prev._tempFile, () => {});
            }
        });
        
        this.player.on('error', (error) => {
            console.error('Audio player error:', error);
            this.textChannel.send('❌ An error occurred while playing. Skipping to next song...');
            this.playNext();
        });
    }

    async play(song) {
        if (!this.connection) return;
        
        // Ensure connection is ready
        try {
            await entersState(this.connection, VoiceConnectionStatus.Ready, 30000);
        } catch (error) {
            console.error('Voice connection failed:', error);
            return;
        }
        
        this.currentSong = song;
        this.playing = true;
        
        let resource;
        try {
                if (song.type === 'youtube') {
                    // primary: try play-dl stream
                    try {
                        const source = await play.stream(song.url);
                        resource = createAudioResource(source.stream, { inputType: source.type, inlineVolume: true });
                        source.stream.on?.('error', (err) => {
                            console.error('play-dl stream error:', err);
                            this.player.stop();
                        });
                    } catch (err) {
                        console.warn('play-dl stream failed, attempting ytdlp download fallback:', err?.message || err);
                        try {
                            const tmpFile = path.join(os.tmpdir(), `yt-${Date.now()}-${Math.random().toString(36).slice(2)}.webm`);
                            await ytdlp.downloadAsync(song.url, { output: tmpFile });
                            song._tempFile = tmpFile;
                            song.source = 'ytdlp';
                            resource = createAudioResource(tmpFile, { inlineVolume: true });
                        } catch (ytdlpErr) {
                            console.error('ytdlp download fallback failed:', ytdlpErr);
                            throw new Error('Failed to stream or download the YouTube video');
                        }
                    }
            } else if (song.type === 'file') {
                if (!fs.existsSync(song.path)) {
                    throw new Error('Audio file not found');
                }
                resource = createAudioResource(song.path, { inlineVolume: true });
            }
        } catch (error) {
            console.error('Error creating audio resource:', error);
            this.textChannel.send('❌ Failed to play the song. Skipping to next...');
            this.playNext();
            return;
        }
        
        if (resource && resource.volume) {
            resource.volume.setVolume(this.volume / 100);
        }
        
        this.player.play(resource);
        this.connection.subscribe(this.player);
        
        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('🎵 Now Playing')
            .setDescription(`**${song.title}**`)
            .addFields(
                { name: '👤 Requested by', value: song.requester.toString(), inline: true },
                { name: '🔊 Volume', value: `${this.volume}%`, inline: true },
                { name: '📋 Queue', value: `${this.songs.length} songs`, inline: true }
            )
            .setTimestamp();
            
        if (song.thumbnail) {
            embed.setThumbnail(song.thumbnail);
        }
        
        this.textChannel.send({ embeds: [embed] });
    }
    
    playNext() {
        if (this.songs.length === 0) {
            this.playing = false;
            this.currentSong = null;
            
            const embed = new EmbedBuilder()
                .setColor(config.embedColor)
                .setTitle('🎵 Queue Finished')
                .setDescription('No more songs in queue!')
                .setTimestamp();
                
            this.textChannel.send({ embeds: [embed] });
            return;
        }
        
        const nextSong = this.songs.shift();
        this.play(nextSong);
    }
    
    addSong(song) {
        this.songs.push(song);
    }
    
    skip() {
        this.player.stop();
    }
    
    pause() {
        this.player.pause();
    }
    
    resume() {
        this.player.unpause();
    }
    
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(config.maxVolume, volume));
        if (this.player.state.resource && this.player.state.resource.volume) {
            this.player.state.resource.volume.setVolume(this.volume / 100);
        }
    }
    
    clear() {
        this.songs = [];
    }
    
    shuffle() {
        for (let i = this.songs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.songs[i], this.songs[j]] = [this.songs[j], this.songs[i]];
        }
    }
}

async function getVideoInfo(url) {
    // Try play-dl first for metadata
    try {
        const info = await play.video_info(url);
        const vd = info.video_details || info.videoDetails || {};
        return {
            title: vd.title || vd.name || 'Unknown title',
            url: vd.url || url,
            duration: vd.durationInSec || vd.lengthSeconds || 0,
            thumbnail: vd.thumbnails?.[0]?.url || null,
            type: 'youtube',
            source: 'play-dl'
        };
    } catch (error) {
        console.warn('play-dl video_info failed, proceeding without metadata:', error?.message || error);
        return {
            title: 'Unknown title',
            url: url,
            duration: 0,
            thumbnail: null,
            type: 'youtube',
            source: 'ytdlp'
        };
    }
}

async function getPlaylistInfo(url) {
    try {
        // Simplified playlist support - extract video IDs from playlist URL
        const playlistId = url.match(/[&?]list=([^&]+)/);
        if (!playlistId) throw new Error('Invalid playlist URL');
        
        // For now, return empty array - full playlist support would need YouTube API
        return [];
    } catch (error) {
        throw new Error('Playlist support requires YouTube API key');
    }
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

module.exports = {
    MusicQueue,
    getVideoInfo,
    getPlaylistInfo,
    formatDuration
};