import * as users from '../services/user.service.js';

export async function list(_req, res) {
  res.status(200).json(await users.list());
}

export async function getById(req, res) {
  res.status(200).json(await users.getById(req.params.id));
}

export async function create(req, res) {
  const user = await users.create(req.body);
  res.location(`${req.baseUrl}/${user._id}`).status(201).json(user);
}
