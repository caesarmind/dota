// All models by name. A function each, because building one takes seconds.
import * as buildings from './buildings.js';
import * as creeps from './creeps.js';
import aldric from './heroes/aldric.js';
import boltz from './heroes/boltz.js';
import elsyn from './heroes/elsyn.js';
import ignia from './heroes/ignia.js';
import korgath from './heroes/korgath.js';
import maleth from './heroes/maleth.js';
import morg from './heroes/morg.js';
import ryuken from './heroes/ryuken.js';
import sylara from './heroes/sylara.js';
import terrok from './heroes/terrok.js';
import thalia from './heroes/thalia.js';
import vesper from './heroes/vesper.js';
import * as monsters from './monsters.js';
import * as nature from './nature.js';
import * as things from './things.js';

export const MODELS = {
  korgath, morg, aldric, terrok, ryuken, boltz, vesper, sylara, elsyn, ignia, maleth, thalia,
  ...creeps, ...monsters, ...buildings, ...nature, ...things,
};
