import Resolver from '@forge/resolver';

const resolver = new Resolver();

resolver.define('getSprintDashboard', async ({ payload }) => {
  const { projectKey } = payload;
  return {
    projectKey: projectKey || 'SCRUM',
    sprintName: 'SCRUM Sprint 2 (Active)',
    issues: [
      { key: `${projectKey || 'SCRUM'}-1`, fields: { summary: 'task1', status: { name: 'To Do' } } },
      { key: `${projectKey || 'SCRUM'}-2`, fields: { summary: 'task2', status: { name: 'In Progress' } } }
    ]
  };
});

export const handler = resolver.getDefinitions();