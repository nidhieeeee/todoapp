const mongoose = require('mongoose');
const { Schema } = mongoose;

const taskSchema = new Schema({
	title: { type: String, required: true, trim: true },
	description: { type: String, default: '' },
	startDate: { type: Date },
	endDate: { type: Date },
	isCompleted: { type: Boolean, default: false },
	createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
