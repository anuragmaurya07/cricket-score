const mongoose = require('mongoose');

const inningSchema = new mongoose.Schema({
    battingTeam: String,
    bowlingTeam: String,
    totalRuns: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    oversBowled: { type: Number, default: 0 },
    totalBalls: { type: Number, default: 0 },
    extras: {
        wides: { type: Number, default: 0 },
        noBalls: { type: Number, default: 0 },
        byes: { type: Number, default: 0 },
        legByes: { type: Number, default: 0 }
    },
    battingPerformance: [{
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        name: String,
        runs: { type: Number, default: 0 },
        balls: { type: Number, default: 0 },
        fours: { type: Number, default: 0 },
        sixes: { type: Number, default: 0 },
        isOut: { type: Boolean, default: false },
        howOut: String,
        bowler: String
    }],
    bowlingPerformance: [{
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        name: String,
        overs: { type: Number, default: 0 },
        balls: { type: Number, default: 0 },
        runsConceded: { type: Number, default: 0 },
        wickets: { type: Number, default: 0 },
        maidens: { type: Number, default: 0 }
    }],
    ballByBall: [{
        over: Number,
        ball: Number,
        runs: Number,
        extraType: String,
        wicket: Boolean,
        batsman: String,
        bowler: String
    }]
});

const matchSchema = new mongoose.Schema({
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    teamA: {
        name: String,
        players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }]
    },
    teamB: {
        name: String,
        players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }]
    },
    overs: Number,
    tossWinner: String,
    tossDecision: { type: String, enum: ['Batting', 'Bowling'] },
    innings: [inningSchema],
    currentInningsIndex: { type: Number, default: 0 },
    striker: String,
    nonStriker: String,
    currentBowler: String,
    status: { type: String, enum: ['upcoming', 'live', 'completed'], default: 'live' },
    winner: String,
    resultNote: String
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
