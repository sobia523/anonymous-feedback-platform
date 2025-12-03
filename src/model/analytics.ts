import mongoose, { Schema, Document } from "mongoose";

export interface Analytics extends Document {
    userId: mongoose.Types.ObjectId;
    event: string;
    metadata: Record<string, any>;
    timestamp: Date;
    ipAddress?: string;
    userAgent?: string;
}

const AnalyticsSchema: Schema<Analytics> = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    event: {
        type: String,
        required: true,
        index: true,
        enum: [
            'message_received',
            'message_sent',
            'link_clicked',
            'link_copied',
            'profile_viewed',
            'sign_up',
            'sign_in',
            'message_deleted',
            'settings_changed'
        ]
    },
    metadata: {
        type: Schema.Types.Mixed,
        default: {}
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    },
    ipAddress: String,
    userAgent: String
}, {
    timestamps: true
});

// Indexes for common queries
AnalyticsSchema.index({ userId: 1, timestamp: -1 });
AnalyticsSchema.index({ event: 1, timestamp: -1 });

const AnalyticsModel = mongoose.models.Analytics || mongoose.model<Analytics>("Analytics", AnalyticsSchema);

export default AnalyticsModel;
