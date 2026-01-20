const { EmbedBuilder } = require('discord.js');
const { formatDuration } = require('../utils/music');
const config = require('../config/config.json');

module.exports = {
    name: 'queue',
    description: 'Show the current music queue',
    async execute(interaction, args, client) {
        const queue = client.queues.get(interaction.guild.id);
        
        if (!queue || (!queue.currentSong && queue.songs.length === 0)) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Empty Queue')
                .setDescription('The music queue is empty!');
            return interaction.reply({ embeds: [embed] });
        }

        const embed = new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('📋 Music Queue')
            .setTimestamp();

        if (queue.currentSong) {
            embed.addFields({
                name: '🎵 Now Playing',
                value: `**${queue.currentSong.title}**\nRequested by: ${queue.currentSong.requester}`,
                inline: false
            });
        }

        if (queue.songs.length > 0) {
            const queueList = queue.songs.slice(0, 10).map((song, index) => 
                `**${index + 1}.** ${song.title}\n👤 ${song.requester}`
            ).join('\n\n');

            embed.addFields({
                name: `📝 Up Next (${queue.songs.length} songs)`,
                value: queueList,
                inline: false
            });

            if (queue.songs.length > 10) {
                embed.addFields({
                    name: '➕ More',
                    value: `And ${queue.songs.length - 10} more songs...`,
                    inline: false
                });
            }
        }

        embed.addFields(
            { name: '🔊 Volume', value: `${queue.volume}%`, inline: true },
            { name: '📊 Total Songs', value: `${queue.songs.length + (queue.currentSong ? 1 : 0)}`, inline: true }
        );

        interaction.reply({ embeds: [embed] });
    }
};