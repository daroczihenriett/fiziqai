import type {ComponentType} from 'react';

import GeneratedSimulation from '@site/src/components/simulation/GeneratedSimulation';

import GalileoRamp from './galileo-ramp';
import type {SimulationName} from './titles';

const simulations: Record<SimulationName, ComponentType> = {
  'galileo-ramp': GalileoRamp,
};

/** `name` is one of the simulations above, or the file of one that was made with AI. */
export default function Simulation({name}: {name: string}) {
  const Component = simulations[name as SimulationName];
  return Component ? <Component /> : <GeneratedSimulation key={name} file={name} />;
}
