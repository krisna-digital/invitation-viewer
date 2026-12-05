import { callFunction } from './api.js';
export const getInvitation = (event, signal) => callFunction('viewer-get-invitation', { event }, signal);
export const submitRsvp = (payload) => callFunction('viewer-submit-rsvp', payload);
