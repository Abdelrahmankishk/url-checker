const MAX_ACTIVE = 10; // checks running at the same time
const MAX_QUEUE = 50; // checks allowed to wait

let active = 0;
const queue = [];

export class ServerBusyError extends Error {}

export async function withLimit(task) {
  if (active < MAX_ACTIVE) {
    active++;
  } else {
    if (queue.length >= MAX_QUEUE) throw new ServerBusyError();
    await new Promise((resolve) => queue.push(resolve)); // wait for a slot
  }

  try {
    return await task();
  } finally {
    const next = queue.shift();
    if (next)
      next(); // pass the slot to the next in line
    else active--;
  }
}
