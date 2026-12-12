import { PORTFOLIO_DATA } from '../data/portfolio';
import type { TargetId, TaskDefinition } from './types';

/**
 * Generates strict 5-agent sequential pipeline tasks for each project card:
 * 1. Agent 01 (Structure Designer) -> draws empty wireframe container
 * 2. Agent 02 (Typographer)        -> writes title, description, labels, button text
 * 3. Agent 03 (Visual Designer)    -> applies surface fill, accent color, typography contrast
 * 4. Agent 04 (Component Developer)-> constructs project SVG preview & interactive button/icon
 * 5. Agent 05 (Quality Inspector)  -> scans layout/type/contrast/button & approves
 *
 * Next project card is strictly blocked via dependsOn until prior project's inspection finishes.
 */
export function buildProjectSequenceTasks(initialDependencyId: string): {
  tasks: TaskDefinition[];
  lastTaskId: string;
} {
  const tasks: TaskDefinition[] = [];
  let prevDep = initialDependencyId;

  const projectTargets: TargetId[] = ['project-0', 'project-1', 'project-2'];

  PORTFOLIO_DATA.projects.slice(0, 3).forEach((project, idx) => {
    const componentId = projectTargets[idx];
    const prefix = `project-${idx}`;
    const shortName = project.name;
    const isFeatured = idx === 0;

    const structureId = `${prefix}-structure`;
    const typeId = `${prefix}-typing`;
    const styleId = `${prefix}-styling`;
    const componentBuildId = `${prefix}-component`;
    const inspectId = `${prefix}-inspect`;

    tasks.push(
      {
        id: structureId,
        phase: 'work',
        agentId: 'structure',
        targetId: componentId,
        componentId,
        kind: 'build_structure',
        label: `Building ${shortName} frame`,
        completionLabel: 'Container complete',
        dependsOn: [prevDep],
        durationMs: isFeatured ? 950 : 720,
        priority: 3,
      },
      {
        id: typeId,
        phase: 'work',
        agentId: 'typographer',
        targetId: componentId,
        componentId,
        kind: 'type_content',
        label: `Writing ${shortName}`,
        completionLabel: 'Content complete',
        dependsOn: [structureId],
        durationMs: isFeatured ? 2100 : 1550,
        priority: 3,
        typingSegments: [
          {
            field: 'title',
            text: project.name.toUpperCase(),
            weight: 0.24,
          },
          {
            field: 'description',
            text: project.description,
            weight: 0.44,
          },
          {
            field: 'meta',
            text: `${project.category} · ${project.stack.join(' · ')}`,
            weight: 0.14,
          },
          {
            field: 'metric',
            text: `${project.metricLabel} · ${project.metricValue}`,
            weight: 0.09,
          },
          {
            field: 'button',
            text: 'Inspect Project',
            weight: 0.09,
          },
        ],
      },
      {
        id: styleId,
        phase: 'work',
        agentId: 'visual',
        targetId: componentId,
        componentId,
        kind: 'apply_styling',
        label: `Styling ${shortName}`,
        completionLabel: 'Visual identity applied',
        dependsOn: [typeId],
        durationMs: isFeatured ? 950 : 780,
        priority: 3,
      },
      {
        id: componentBuildId,
        phase: 'work',
        agentId: 'developer',
        targetId: componentId,
        componentId,
        kind: 'build_component',
        label: `Building ${shortName} UI`,
        completionLabel: 'Components interactive',
        dependsOn: [styleId],
        durationMs: isFeatured ? 1100 : 900,
        priority: 3,
      },
      {
        id: inspectId,
        phase: 'work',
        agentId: 'inspector',
        targetId: componentId,
        componentId,
        kind: 'inspect_component',
        label: `Inspecting ${shortName}`,
        completionLabel: 'Component approved',
        dependsOn: [componentBuildId],
        durationMs: isFeatured ? 950 : 780,
        priority: 3,
      },
    );

    prevDep = inspectId;
  });

  return { tasks, lastTaskId: prevDep };
}
