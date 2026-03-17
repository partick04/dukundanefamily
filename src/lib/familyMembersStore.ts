export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  avatar?: string;
}

export const familyMembersData: Record<string, { name: string; members: FamilyMember[] }> = {
  '1': {
    name: 'Doe Family',
    members: [
      { id: 'm1', name: 'John Doe', role: 'Father', initials: 'JD', color: 'gradient-primary' },
      { id: 'm2', name: 'Sarah Doe', role: 'Mother', initials: 'SD', color: 'gradient-secondary' },
      { id: 'm3', name: 'Marie Doe', role: 'Daughter', initials: 'MD', color: 'gradient-accent' },
    ],
  },
  '2': {
    name: 'Smith Family',
    members: [
      { id: 'm4', name: 'David Smith', role: 'Father', initials: 'DS', color: 'gradient-primary' },
      { id: 'm5', name: 'Emma Smith', role: 'Mother', initials: 'ES', color: 'gradient-secondary' },
    ],
  },
  '3': {
    name: 'Extended Family',
    members: [
      { id: 'm6', name: 'Peter K.', role: 'Uncle', initials: 'PK', color: 'gradient-primary' },
      { id: 'm7', name: 'Grace K.', role: 'Aunt', initials: 'GK', color: 'gradient-accent' },
      { id: 'm8', name: 'Paul K.', role: 'Cousin', initials: 'PK', color: 'gradient-secondary' },
    ],
  },
};

export const getFamilyMemberCount = (familyId: string): number => {
  return familyMembersData[familyId]?.members.length ?? 0;
};

export const getFamilyMembers = (familyId: string): FamilyMember[] => {
  return familyMembersData[familyId]?.members ?? [];
};
