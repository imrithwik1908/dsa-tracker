import { ObjectId } from "mongodb";

export function serializeDocument<T extends { _id?: ObjectId }>(document: T) {
  const { _id, ...rest } = document;
  return {
    ...rest,
    mongoId: _id?.toString()
  };
}

export function withoutMongoId<T extends { mongoId?: string }>(document: T) {
  const { mongoId, ...rest } = document;
  return rest;
}
