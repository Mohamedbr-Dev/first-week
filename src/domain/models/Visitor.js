// Visitor Model Factory

export function createVisitor({ id, name, email }) {
  return {
    id,
    name,
    email,

    visitTime: new Date().toISOString(),
  }
}
