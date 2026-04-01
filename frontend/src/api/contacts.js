import client from './client';

export const getContacts = (params) => client.get('/contacts', { params }).then((r) => r.data);
export const getContact = (id) => client.get(`/contacts/${id}`).then((r) => r.data);
export const createContact = (data) => client.post('/contacts', data).then((r) => r.data);
export const updateContact = (id, data) => client.put(`/contacts/${id}`, data).then((r) => r.data);
export const deleteContact = (id) => client.delete(`/contacts/${id}`).then((r) => r.data);
