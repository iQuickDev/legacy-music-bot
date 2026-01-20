const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [
    {
        name: 'play',
        description: 'Play music from YouTube URL or attachment',
        options: [{
            name: 'query',
            description: 'YouTube URL or search query',
            type: 3,
            required: false
        }]
    },
    { name: 'pause', description: 'Pause the current song' },
    { name: 'resume', description: 'Resume the paused song' },
    { name: 'skip', description: 'Skip the current song' },
    { name: 'stop', description: 'Stop music and clear queue' },
    { name: 'queue', description: 'Show the current queue' },
    { name: 'shuffle', description: 'Shuffle the queue' },
    { name: 'clear', description: 'Clear the queue' },
    {
        name: 'volume',
        description: 'Set or check volume',
        options: [{
            name: 'level',
            description: 'Volume level (0-1000)',
            type: 4,
            required: false
        }]
    }
    ,{ name: 'join', description: 'Make the bot join your voice channel' }
];

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log('Deploying slash commands...');
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log('✅ Slash commands deployed!');
    } catch (error) {
        console.error(error);
    }
})();