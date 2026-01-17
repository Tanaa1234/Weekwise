import * as scheduleService from '../services/scheduleService.js';

export const create = async (req, res, next) => {
    try {
        const { audience, topics } = req.body;
        const schedule = await scheduleService.createSchedule(audience, topics);
        res.status(201).json(schedule);
    } catch (error) {
        next(error);
    }
};

export const getById = async (req, res, next) => {
    try {
        const schedule = await scheduleService.getSchedule(req.params.id);
        if (!schedule) {
            return res.status(404).json({ error: 'Schedule not found' });
        }
        res.json(schedule);
    } catch (error) {
        next(error);
    }
};

export const update = async (req, res, next) => {
    try {
        const { topics } = req.body;
        const schedule = await scheduleService.updateSchedule(req.params.id, topics);
        res.json(schedule);
    } catch (error) {
        next(error);
    }
};

export const remove = async (req, res, next) => {
    try {
        await scheduleService.deleteSchedule(req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

export const finalizeSchedule = async (req, res, next) => {
    try {
        const schedule = await scheduleService.finalizeSchedule(req.params.id);
        res.json(schedule);
    } catch (error) {
        next(error);
    }
};

export const generateNextWeek = async (req, res, next) => {
    try {
        const nextSchedule = await scheduleService.generateNextWeek(req.params.id);
        res.json(nextSchedule);
    } catch (error) {
        next(error);
    }
};
