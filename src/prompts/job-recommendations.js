import { z } from 'zod';

/**
 * Job Recommendations Schema - Parameters for job recommendations
 */
export const jobRecommendationsSchema = z.object({
  skills: z.string()
    .describe('A list of skills the job seeker possesses'),
  experienceLevel: z.string()
    .describe('The experience level of the job seeker (e.g., entry-level, mid-level, senior)'),
  preferredLocation: z.string()
    .describe('The preferred location for jobs (can be remote, hybrid, or specific locations)'),
  jobSeekerInterests: z.string()
    .describe('Areas of interest for the job seeker that can help guide job recommendations'),
  jobType: z.string()
    .describe('The type of job the seeker is looking for (e.g., full-time, part-time, contract, internship)'),
});


/**
 * Complete job recommendations prompt definition for MCP server
 */
export const jobRecommendationsPrompt = (server) => server.prompt(
  'job_recommendations',
  'Get personalized job recommendations based on skills and preferences',
  // `.shape`, not the wrapped schema — see the note in prompts/search-jobs.js.
  jobRecommendationsSchema.shape,
  (inputs) => {
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `
You are a career advisor helping a job seeker find relevant jobs.

Job Seeker Profile:
- Skills: ${inputs.skills}
- Experience Level: ${inputs.experienceLevel}
- Preferred Location: ${inputs.preferredLocation}
- Areas of Interest: ${inputs.jobSeekerInterests}
- Job Type Preference: ${inputs.jobType}

Search for current job postings that fit this profile, then recommend the most suitable ones.
For each, explain how the job requirements match the person's skills, experience level and interests. Recommend roles they have a good chance of getting.
`,
          },
        },
      ],
    };
  },
);
