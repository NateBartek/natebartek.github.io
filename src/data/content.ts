// All the text for your site lives here, so you can update it without


export type SkillLevel = 'green' | 'blue' | 'black'

export type Skill = {
  name: string
  level: SkillLevel
}

export type Project = {
  title: string
  description: string
  tags: string[]
  link?: string // optional: leave it out if there's nothing to link to yet
}

// Skills are rated like ski runs:
// green = learning, blue = comfortable, black = expert
export const skills: Skill[] = [
  { name: 'Python', level: 'black' },
  { name: 'SQL', level: 'blue' },
  { name: 'Git', level: 'blue' },
  { name: 'React', level: 'green' },
  { name: 'TypeScript', level: 'green' },
]

export const projects: Project[] = [
  {
    title: 'project one ',
    description: 'description of project one',
    tags: ['React', 'TypeScript'],
  },
  {
    title: 'Second project',
    description: 'One or two sentences about what you built and why it was interesting.',
    tags: ['Python'],
  },
  {
    title: 'Third project',
    description: 'what i built put here.',
    tags: ['SQL'],
  },
]
export type Photo = {
  src?: string // leave out to show a placeholder box
  alt: string // describes the photo for screen readers and search engines
}

export const aboutPhotos: Photo[] = [
  { alt: 'Photo of me' },
  { alt: 'Out on the trails' },
  { alt: 'On the slopes' },
]

export const links = {
  email: 'NathanBartek0@gmail.com',
  github: 'https://github.com/NateBartek',
  linkedin: 'www.linkedin.com/in/nathan-bartek',
}
