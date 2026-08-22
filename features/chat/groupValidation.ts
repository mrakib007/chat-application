export type GroupFormErrors = {
  name?: string;
  participants?: string;
};

export function validateGroupForm(
  name: string,
  participantIds: string[],
): GroupFormErrors {
  const errors: GroupFormErrors = {};

  if (!name.trim()) {
    errors.name = "Give your group a name.";
  }

  if (new Set(participantIds).size < 2) {
    errors.participants = "Choose at least two other people.";
  }

  return errors;
}
