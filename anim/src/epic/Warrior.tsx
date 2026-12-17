import React from 'react';

// Parametric Mahabharat character, flat-vector, drawn in code (original art).
// Local coords: feet centre at (0,0), facing right (+x), ~520 px tall at scale 1.
// Arms and legs use 2-bone IK towards hand/foot targets, so poses are just a few target points.

export type Look = {
  skin: string; cloth: string; cloth2: string; armour?: string; crown: 'mukut' | 'kirita' | 'band' | 'jata' | 'horns' | 'none' | 'bun';
  crownC?: string; hair: string; beard?: string; stache?: boolean; wpn: Wpn; b?: number; h?: number;
  kundal?: boolean; gem?: boolean; halo?: string; sun?: boolean; female?: boolean; fangs?: boolean; peacock?: boolean;
  thread?: boolean; moon?: boolean; snake?: boolean; tiger?: boolean; young?: boolean; glowArmour?: boolean;
  // vanara (2026-12-11, Makaradhwaj Short): monkey face mask + muzzle, long tail; tailFire = burning tail tip
  vanara?: boolean; muzzle?: string; tailFire?: boolean;
  // Bhasmasur Short (2026-12-14): fireHand = the boon hand glows with ash-fire
  fireHand?: boolean;
};
export type Wpn = 'bow' | 'bow3' | 'mace' | 'sword' | 'axe' | 'trishul' | 'vajra' | 'plough' | 'spear' | 'chakra' | 'club' | 'none';
export type Pose = 'stand' | 'draw' | 'raise' | 'strike' | 'point' | 'bless' | 'curse' | 'roar' | 'wheel' | 'kneel' | 'sit' | 'down' | 'hurl' | 'hug' | 'namaste' | 'fly' | 'dhyan' | 'dance' | 'dance2' | 'crown';

const GOLD = '#f2b636', GOLD2 = '#b9791c', INK = '#1d0f07';

export const LOOKS: Record<string, Look> = {
  arjun: {skin: '#c4885c', cloth: '#f3efe2', cloth2: '#b3261e', armour: '#c9952f', crown: 'mukut', hair: '#1a1210', stache: true, wpn: 'bow', kundal: true},
  krishna: {skin: '#3d6fc4', cloth: '#f4b81f', cloth2: '#2f9e5b', crown: 'kirita', hair: '#141018', wpn: 'none', peacock: true, halo: '#ffe9a8', kundal: true},
  karna: {skin: '#dba46c', cloth: '#8e1e22', cloth2: '#f4b81f', armour: '#ffd24a', glowArmour: true, crown: 'mukut', hair: '#2a160c', stache: true, wpn: 'bow', kundal: true, sun: true, halo: '#ffb43a'},
  bhishma: {skin: '#e3b78f', cloth: '#f7f4ee', cloth2: '#d9a441', armour: '#c8ccd2', crown: 'mukut', crownC: '#dfe3e8', hair: '#f2f2f2', beard: '#f4f4f4', stache: true, wpn: 'bow', kundal: true},
  drona: {skin: '#d6a575', cloth: '#e57a22', cloth2: '#fff0d2', crown: 'jata', hair: '#ecebe6', beard: '#efeeea', stache: true, wpn: 'bow', thread: true},
  bhim: {skin: '#a96a3e', cloth: '#b8322a', cloth2: '#f2b636', crown: 'band', hair: '#1a1008', stache: true, wpn: 'mace', b: 1.42, h: 1.06, kundal: true},
  duryodhan: {skin: '#c38b5d', cloth: '#5d1f73', cloth2: '#f2b636', armour: '#3e4157', crown: 'mukut', crownC: '#d49a2a', hair: '#120c0a', stache: true, wpn: 'mace', b: 1.25, h: 1.03, kundal: true},
  ashwatthama: {skin: '#c78c5e', cloth: '#243a73', cloth2: '#e0e6f0', crown: 'jata', hair: '#120c0a', stache: true, wpn: 'bow', gem: true, thread: true},
  abhimanyu: {skin: '#d9a171', cloth: '#2d7fe8', cloth2: '#f2b636', armour: '#c9952f', crown: 'mukut', hair: '#1a1210', wpn: 'bow', young: true, h: 0.9, kundal: true},
  ghatotkach: {skin: '#4f6d3d', cloth: '#3a2414', cloth2: '#8a5a2b', crown: 'horns', hair: '#6b2d14', stache: true, wpn: 'club', b: 1.55, h: 1.08, fangs: true},
  satyaki: {skin: '#bf7f4f', cloth: '#1f7a6d', cloth2: '#f2b636', armour: '#9aa5b1', crown: 'mukut', crownC: '#cfd6de', hair: '#140e0a', stache: true, wpn: 'sword', kundal: true},
  yudhishthir: {skin: '#d29a6c', cloth: '#f5efe0', cloth2: '#2a6cc4', crown: 'mukut', hair: '#1a1210', beard: '#1a1210', stache: true, wpn: 'spear', kundal: true},
  nakul: {skin: '#d6a070', cloth: '#2f9e8f', cloth2: '#f2b636', crown: 'band', hair: '#1a1210', stache: true, wpn: 'sword'},
  sahadev: {skin: '#cf9868', cloth: '#7a4bc2', cloth2: '#f2b636', crown: 'band', hair: '#1a1210', stache: true, wpn: 'sword'},
  shikhandi: {skin: '#c88e60', cloth: '#d6336c', cloth2: '#f6d365', crown: 'band', hair: '#1a1210', wpn: 'bow', kundal: true},
  jayadrath: {skin: '#bf895d', cloth: '#2f5b2f', cloth2: '#d4a73a', crown: 'mukut', hair: '#120c0a', stache: true, wpn: 'sword'},
  dushasan: {skin: '#b8825a', cloth: '#3a1414', cloth2: '#c9952f', armour: '#4a3a3a', crown: 'mukut', crownC: '#b98a2a', hair: '#0f0a08', stache: true, wpn: 'mace', b: 1.15},
  kunti: {skin: '#e0ad82', cloth: '#f4f1ea', cloth2: '#d9a441', crown: 'bun', hair: '#d8d8d8', wpn: 'none', female: true},
  subhadra: {skin: '#e3ad7f', cloth: '#f2b636', cloth2: '#c2185b', crown: 'bun', hair: '#120c0a', wpn: 'none', female: true},
  parshuram: {skin: '#d39b69', cloth: '#e8742a', cloth2: '#7a3b14', crown: 'jata', hair: '#3a2a20', beard: '#3a2a20', stache: true, wpn: 'axe', thread: true, b: 1.15},
  indra: {skin: '#e2b383', cloth: '#1f4aa8', cloth2: '#f2b636', crown: 'kirita', hair: '#1a1210', stache: true, wpn: 'vajra', halo: '#fff2c0', kundal: true},
  shiv: {skin: '#9db7cf', cloth: '#d9a441', cloth2: '#3a2a1a', crown: 'jata', hair: '#2a1e1a', wpn: 'trishul', moon: true, snake: true, tiger: true, halo: '#cfe8ff'},
  balram: {skin: '#f0d9bd', cloth: '#1f3a93', cloth2: '#f2b636', crown: 'mukut', hair: '#1a1210', stache: true, wpn: 'plough', b: 1.2, kundal: true},
  kripa: {skin: '#d8ab80', cloth: '#f0c27a', cloth2: '#fff4dc', crown: 'jata', hair: '#e7e5df', beard: '#ebe9e4', stache: true, wpn: 'bow', thread: true},
  kritavarma: {skin: '#c08b60', cloth: '#6b4a2a', cloth2: '#d4a73a', armour: '#8a7458', crown: 'mukut', hair: '#120c0a', stache: true, wpn: 'sword'},
  shakuni: {skin: '#caa07a', cloth: '#3b3b3b', cloth2: '#9b7d3a', crown: 'band', hair: '#2a2420', beard: '#2a2420', stache: true, wpn: 'none'},
  barbarik: {skin: '#c48a5a', cloth: '#7b2cbf', cloth2: '#f2b636', crown: 'mukut', hair: '#1a1210', wpn: 'bow3', young: true, kundal: true},
  bhurishrava: {skin: '#c99066', cloth: '#4a5d23', cloth2: '#d4a73a', armour: '#7d6a4a', crown: 'mukut', hair: '#140e0a', stache: true, wpn: 'sword'},
  dhrishtadyumna: {skin: '#c6905f', cloth: '#b5651d', cloth2: '#f2b636', armour: '#8b8f98', crown: 'mukut', hair: '#140e0a', stache: true, wpn: 'sword'},
  somadatt: {skin: '#d3a77e', cloth: '#7d5a2a', cloth2: '#e6c98a', crown: 'mukut', hair: '#bdbdbd', beard: '#c8c8c8', stache: true, wpn: 'bow'},
  lakshman: {skin: '#d4a074', cloth: '#e08a1e', cloth2: '#f6d365', crown: 'mukut', hair: '#120c0a', wpn: 'sword', young: true, h: 0.92},
  drupad: {skin: '#cf9a6c', cloth: '#a33a2a', cloth2: '#f2b636', crown: 'mukut', hair: '#5a5a5a', beard: '#6a6a6a', stache: true, wpn: 'sword'},
  virat: {skin: '#d2a076', cloth: '#2a6f4f', cloth2: '#f2b636', crown: 'mukut', hair: '#8a8a8a', beard: '#9a9a9a', stache: true, wpn: 'spear'},
  soldier: {skin: '#b98055', cloth: '#d8c49a', cloth2: '#8a2a1e', armour: '#7c6a52', crown: 'band', crownC: '#8a6a3a', hair: '#140e0a', stache: true, wpn: 'spear'},
  soldier2: {skin: '#a87348', cloth: '#9a8a6a', cloth2: '#3a4f7a', armour: '#5e6470', crown: 'band', crownC: '#8a6a3a', hair: '#140e0a', stache: true, wpn: 'sword'},
  daitya: {skin: '#6a3f8a', cloth: '#2a1630', cloth2: '#c9952f', crown: 'horns', hair: '#1a0a1a', stache: true, wpn: 'club', b: 1.5, h: 1.1, fangs: true},
  // Ramayan (2026-12-11)
  hanuman: {skin: '#e07a2e', cloth: '#d8261c', cloth2: '#f6c12a', crown: 'mukut', hair: '#b8521a', wpn: 'mace', b: 1.32, h: 1.04, kundal: true, vanara: true, muzzle: '#f7d6a6', halo: '#ffe2a0'},
  makaradhwaj: {skin: '#c98448', cloth: '#127c86', cloth2: '#f2b636', armour: '#2e9aa0', crown: 'band', crownC: '#f2b636', hair: '#7a4418', wpn: 'sword', b: 1.15, h: 0.98, kundal: true, vanara: true, muzzle: '#f0cfa0'},
  ahiravan: {skin: '#5b3f86', cloth: '#1e1030', cloth2: '#c9952f', armour: '#3a2550', crown: 'mukut', crownC: '#c9952f', hair: '#120a1a', stache: true, wpn: 'sword', b: 1.35, h: 1.06, fangs: true, kundal: true},
  ram: {skin: '#3f78b4', cloth: '#f4b81f', cloth2: '#d8261c', crown: 'mukut', hair: '#141018', wpn: 'bow', kundal: true, halo: '#ffe9a8'},
  // Lakshman-Urmila Short (2026-12-11)
  sita: {skin: '#e6b388', cloth: '#f2a623', cloth2: '#c2185b', crown: 'bun', hair: '#120c0a', wpn: 'none', female: true, kundal: true},
  urmila: {skin: '#e3ad80', cloth: '#9c27b0', cloth2: '#f2b636', crown: 'bun', hair: '#120c0a', wpn: 'none', female: true, kundal: true},
  nidra: {skin: '#cbbcf0', cloth: '#2c2a8a', cloth2: '#9fb4ff', crown: 'kirita', hair: '#1a1440', wpn: 'none', female: true, kundal: true, halo: '#cfd8ff'},
  meghnad: {skin: '#3f6a7a', cloth: '#3a0f2a', cloth2: '#c9952f', armour: '#2a3550', crown: 'mukut', crownC: '#d4a02a', hair: '#0a0a14', stache: true, wpn: 'bow', b: 1.2, h: 1.04, fangs: true, kundal: true},
  brahma: {skin: '#e8b060', cloth: '#d8261c', cloth2: '#f6c12a', crown: 'kirita', hair: '#f2f2f2', beard: '#f4f4f4', stache: true, wpn: 'none', halo: '#fff0b0', thread: true, kundal: true},
  vibhishan: {skin: '#5f7fa8', cloth: '#f4efe2', cloth2: '#2f9e5b', crown: 'mukut', hair: '#141018', beard: '#141018', stache: true, wpn: 'mace', b: 1.15, kundal: true},
  // Ardhanarishwar Short (2026-12-14): Parvati, Bhringi rishi, and Bhringi drained to bones (pale, thin, no gore)
  parvati: {skin: '#f0c39a', cloth: '#c2185b', cloth2: '#f2b636', crown: 'mukut', hair: '#120c0a', wpn: 'none', female: true, kundal: true, halo: '#ffd0e0'},
  bhringi: {skin: '#c99a6a', cloth: '#e8742a', cloth2: '#fff0d2', crown: 'jata', hair: '#6a625a', beard: '#d8d4cc', stache: true, wpn: 'none', thread: true, b: 0.9},
  bhringi_bones: {skin: '#e6dfcf', cloth: '#8f877a', cloth2: '#c9c0ae', crown: 'jata', hair: '#9a948c', beard: '#e4e0d8', stache: true, wpn: 'none', b: 0.55},
  // Mohini-Bhasmasur Short (2026-12-14)
  vishnu: {skin: '#3d6fc4', cloth: '#f4b81f', cloth2: '#d8261c', crown: 'kirita', hair: '#141018', wpn: 'chakra', kundal: true, halo: '#ffe9a8', thread: true},
  mohini: {skin: '#f2c8a0', cloth: '#7b2cbf', cloth2: '#f2b636', crown: 'mukut', hair: '#0e0a0a', wpn: 'none', female: true, kundal: true},
  bhasmasur: {skin: '#7a3b4a', cloth: '#1e1014', cloth2: '#c9952f', armour: '#3a1a22', crown: 'horns', hair: '#140a0e', stache: true, wpn: 'none', b: 1.35, h: 1.06, fangs: true, kundal: true},
  daitya2: {skin: '#3f5f8a', cloth: '#1a1a2a', cloth2: '#a3792f', crown: 'horns', hair: '#0a0a1a', stache: true, wpn: 'axe', b: 1.35, h: 1.02, fangs: true},
  // Rukmini haran Short (2026-12-15)
  rukmini: {skin: '#efc29a', cloth: '#d81b45', cloth2: '#f2b636', crown: 'mukut', hair: '#120c0a', wpn: 'none', female: true, kundal: true},
  rukmi: {skin: '#c99062', cloth: '#5a1f1f', cloth2: '#d4a73a', armour: '#7a3a2a', crown: 'mukut', crownC: '#d49a2a', hair: '#140e0a', stache: true, wpn: 'sword', b: 1.15, kundal: true},
  shishupal: {skin: '#b98258', cloth: '#2a2a4a', cloth2: '#c9952f', armour: '#3a3a5a', crown: 'mukut', crownC: '#b98a2a', hair: '#0f0a08', stache: true, wpn: 'mace', b: 1.2, h: 1.03, kundal: true},
  jarasandh: {skin: '#a87048', cloth: '#4a2a14', cloth2: '#c9952f', armour: '#5a4a3a', crown: 'mukut', crownC: '#a88a3a', hair: '#1a1008', beard: '#1a1008', stache: true, wpn: 'mace', b: 1.45, h: 1.06},
  brahmin: {skin: '#d6a575', cloth: '#f6efe0', cloth2: '#e57a22', crown: 'jata', hair: '#3a2e26', stache: false, wpn: 'none', thread: true},
  bhishmak: {skin: '#d6a47a', cloth: '#f2ead8', cloth2: '#8e1e22', crown: 'mukut', hair: '#cfcfcf', beard: '#d8d8d8', stache: true, wpn: 'none', kundal: true},
  // Raja Harishchandra long video (2026-12-15): royal, exiled (plain) and cremation-ground (dom) looks of the same family
  harish: {skin: '#d29a6c', cloth: '#f6efe0', cloth2: '#c62828', armour: '#d9a441', crown: 'mukut', hair: '#1a1210', beard: '#1a1210', stache: true, wpn: 'none', kundal: true, halo: '#ffe9a8'},
  harish_van: {skin: '#c98f62', cloth: '#e6dcc4', cloth2: '#9a8462', crown: 'none', hair: '#1a1210', beard: '#1a1210', stache: true, wpn: 'none'},
  harish_dom: {skin: '#bf8458', cloth: '#5a4634', cloth2: '#2e2218', crown: 'band', crownC: '#6a4a2a', hair: '#1a1210', beard: '#1a1210', stache: true, wpn: 'spear'},
  shaivya: {skin: '#efc29a', cloth: '#c2185b', cloth2: '#f2b636', crown: 'mukut', hair: '#120c0a', wpn: 'none', female: true, kundal: true},
  shaivya_van: {skin: '#e3b088', cloth: '#d8cbb0', cloth2: '#8a6a4a', crown: 'bun', hair: '#120c0a', wpn: 'none', female: true},
  rohit: {skin: '#e3ad80', cloth: '#f2b636', cloth2: '#2d7fe8', crown: 'mukut', hair: '#1a1210', wpn: 'none', young: true, kundal: true},
  rohit_van: {skin: '#dba67a', cloth: '#e6dcc4', cloth2: '#b07a3a', crown: 'none', hair: '#1a1210', wpn: 'none', young: true},
  vishwamitra: {skin: '#d39b69', cloth: '#e8742a', cloth2: '#7a2a14', crown: 'jata', hair: '#5a4a40', beard: '#cfcac2', stache: true, wpn: 'none', thread: true, b: 1.1},
  vashishtha: {skin: '#e0b088', cloth: '#f7f4ee', cloth2: '#e8a02a', crown: 'jata', hair: '#e8e6e0', beard: '#f2f0ea', stache: true, wpn: 'none', thread: true, halo: '#fff2c8'},
  chandal: {skin: '#7a5236', cloth: '#2e2a26', cloth2: '#7a2a1a', crown: 'band', crownC: '#3a2a1a', hair: '#0e0a08', beard: '#0e0a08', stache: true, wpn: 'club', b: 1.35, h: 1.04},
  praja: {skin: '#c08a5e', cloth: '#e8d8b0', cloth2: '#3a7a5a', crown: 'none', hair: '#1a1210', stache: true, wpn: 'none'},
  praja2: {skin: '#b47e52', cloth: '#d9c39a', cloth2: '#a33a2a', crown: 'band', crownC: '#e08a1e', hair: '#1a1210', stache: true, wpn: 'none'},
  praja3: {skin: '#d6a47a', cloth: '#2f7a8a', cloth2: '#f2b636', crown: 'bun', hair: '#120c0a', wpn: 'none', female: true},
  guard: {skin: '#b98055', cloth: '#d8c49a', cloth2: '#8a2a1e', armour: '#c9952f', crown: 'band', crownC: '#c9952f', hair: '#140e0a', stache: true, wpn: 'spear'},
  guard2: {skin: '#a87348', cloth: '#9a8a6a', cloth2: '#8a2a1e', armour: '#c9952f', crown: 'band', crownC: '#c9952f', hair: '#140e0a', stache: true, wpn: 'spear'},
  // Swarg, Narak aur Yamlok long video (2026-12-15)
  yamraj: {skin: '#2f5a66', cloth: '#8e1e22', cloth2: '#f2b636', armour: '#c9952f', crown: 'mukut', crownC: '#e0a82a', hair: '#0a0a12', stache: true, wpn: 'mace', b: 1.3, h: 1.05, kundal: true, halo: '#c9a0ff'},
  chitragupt: {skin: '#c98f62', cloth: '#f2b636', cloth2: '#8e1e22', crown: 'mukut', crownC: '#d9a441', hair: '#1a1210', stache: true, wpn: 'none', kundal: true, thread: true},
  yamdoot: {skin: '#3e2e52', cloth: '#1a1020', cloth2: '#7a2a1a', armour: '#2a1f36', crown: 'horns', hair: '#0a0610', stache: true, wpn: 'none', b: 1.3, h: 1.04, fangs: true},
  yamdoot2: {skin: '#4e2a2a', cloth: '#1e1414', cloth2: '#5a3a8a', armour: '#3a2222', crown: 'horns', hair: '#120808', stache: true, wpn: 'club', b: 1.35, h: 1.04, fangs: true},
  devdoot: {skin: '#f0c49a', cloth: '#fbf6ea', cloth2: '#f2b636', crown: 'kirita', hair: '#1a1210', wpn: 'none', kundal: true, halo: '#fff2c0'},
  devdoot2: {skin: '#e8b88a', cloth: '#fff4d6', cloth2: '#4fa3e0', crown: 'kirita', hair: '#1a1210', wpn: 'none', kundal: true, halo: '#fff2c0'},
  vriddh: {skin: '#c99a70', cloth: '#f4efe2', cloth2: '#c9a46a', crown: 'none', hair: '#e8e6e0', beard: '#efede8', stache: true, wpn: 'none'},
  vriddha: {skin: '#d6a77e', cloth: '#f2e8d4', cloth2: '#b07a3a', crown: 'bun', hair: '#dcdad4', wpn: 'none', female: true},
  beta: {skin: '#c08a5e', cloth: '#f4efe2', cloth2: '#c9a46a', crown: 'none', hair: '#1a1210', stache: true, wpn: 'none'},
  pota: {skin: '#dba67a', cloth: '#f4efe2', cloth2: '#e08a1e', crown: 'none', hair: '#1a1210', wpn: 'none', young: true},
  nachiketa: {skin: '#dba67a', cloth: '#f08a24', cloth2: '#fff0d2', crown: 'bun', hair: '#1a1210', wpn: 'none', young: true, thread: true},
  vajashrava: {skin: '#d39b69', cloth: '#f7f4ee', cloth2: '#e8742a', crown: 'jata', hair: '#6a625a', beard: '#bdb8b0', stache: true, wpn: 'none', thread: true},
  savitri: {skin: '#efc29a', cloth: '#e65100', cloth2: '#f2b636', crown: 'bun', hair: '#120c0a', wpn: 'none', female: true, kundal: true},
  satyavan: {skin: '#c98f62', cloth: '#e6dcc4', cloth2: '#2f7a3a', crown: 'none', hair: '#1a1210', stache: true, wpn: 'axe'},
  apsara: {skin: '#f2c8a0', cloth: '#d81b60', cloth2: '#f2b636', crown: 'mukut', hair: '#0e0a0a', wpn: 'none', female: true, kundal: true},
  apsara2: {skin: '#efc29a', cloth: '#00897b', cloth2: '#f2b636', crown: 'mukut', hair: '#0e0a0a', wpn: 'none', female: true, kundal: true},
  gandharva: {skin: '#e0b088', cloth: '#1e88e5', cloth2: '#f2b636', crown: 'mukut', hair: '#1a1210', stache: true, wpn: 'none', kundal: true},
};

type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const rot = (v: V, deg: number): V => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};
const mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// 2-bone IK: shoulder/hip S, target T -> [elbow/knee, reached end]
const ik = (S: V, T: V, L1: number, L2: number, bend: number): [V, V] => {
  const dx = T[0] - S[0], dy = T[1] - S[1];
  const d0 = Math.hypot(dx, dy) || 1;
  const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, d0));
  const a = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const ang = a + bend * al;
  return [[S[0] + L1 * Math.cos(ang), S[1] + L1 * Math.sin(ang)], [S[0] + (dx / d0) * d, S[1] + (dy / d0) * d]];
};

type P = {fh: V; bh: V; ff: V; bf: V; hip?: V; lean?: number; tilt?: number; wa?: number; wh?: 'f' | 'b'};
const POSES: Record<Pose, P> = {
  stand: {fh: [40, 168], bh: [-40, 166], ff: [34, 0], bf: [-30, 0]},
  draw: {fh: [180, -8], bh: [24, -18], ff: [62, 0], bf: [-56, 0], lean: 4},
  raise: {fh: [36, -178], bh: [-46, 128], ff: [44, 0], bf: [-46, 0], lean: -5, wa: -35},
  strike: {fh: [150, 92], bh: [-62, 108], ff: [76, 0], bf: [-62, 0], lean: 14, wa: 118},
  point: {fh: [180, -32], bh: [-48, 148], ff: [40, 0], bf: [-36, 0], lean: 3, wh: 'b'},
  bless: {fh: [70, 4], bh: [-48, 148], ff: [30, 0], bf: [-30, 0], wh: 'b'},
  curse: {fh: [176, -52], bh: [-48, 148], ff: [52, 0], bf: [-44, 0], lean: 4, wh: 'b'},
  roar: {fh: [84, -158], bh: [-84, -150], ff: [56, 0], bf: [-56, 0], lean: -8, wa: -20},
  wheel: {fh: [30, -176], bh: [-26, -176], ff: [46, 0], bf: [-46, 0], lean: -3},
  kneel: {fh: [72, 118], bh: [-36, 128], ff: [72, 0], bf: [-104, 0], hip: [0, -150], lean: 12, tilt: 8, wa: 60},
  sit: {fh: [72, 104], bh: [-30, 112], ff: [86, -8], bf: [-50, -8], hip: [0, -66], lean: 4, tilt: 10, wa: 90},
  down: {fh: [120, -60], bh: [-120, -40], ff: [40, 0], bf: [-40, 0]},
  hurl: {fh: [170, -40], bh: [-80, 60], ff: [76, 0], bf: [-64, 0], lean: 10, wa: 75},
  hug: {fh: [128, 34], bh: [112, 22], ff: [40, 0], bf: [-30, 0], lean: 8, wa: 150},
  namaste: {fh: [64, 40], bh: [58, 44], ff: [30, 0], bf: [-30, 0], wa: 150},
  fly: {fh: [150, -150], bh: [-120, 60], ff: [-80, -70], bf: [-170, -30], lean: 18, wa: -30},
  // seated meditation, palms joined (Ardhanarishwar Short, 2026-12-14)
  dhyan: {fh: [64, 40], bh: [58, 44], ff: [86, -8], bf: [-50, -8], hip: [0, -66], lean: 2, tilt: 4, wa: 150},
  // dance mudras + front hand on top of the head (Mohini-Bhasmasur Short, 2026-12-14)
  dance: {fh: [130, -120], bh: [-120, -50], ff: [70, -40], bf: [-24, 0], lean: -4, tilt: -6},
  dance2: {fh: [150, -150], bh: [110, -10], ff: [24, 0], bf: [-70, -34], lean: 6, tilt: 6},
  crown: {fh: [24, -122], bh: [-70, 60], ff: [40, 0], bf: [-36, 0], lean: -2, tilt: 4},
};
const HAND0: Record<string, V> = {draw: [100, -12]};

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

export type WarriorProps = {who: string; pose?: Pose; anim?: string; t: number; sil?: string; expr?: 'calm' | 'angry' | 'sad' | 'sleep'; look?: Look; seed?: number;
  // blend the arms/feet towards another pose (k 0..1), for slow pose changes (Bhasmasur Short, 2026-12-14)
  blend?: {to: Pose; k: number};
  // something held in the front hand (Rukmini Short, 2026-12-15)
  item?: 'scroll' | 'letter' | 'diya' | 'garland' | 'pouch' | 'coin' | 'cloth' | 'book' | 'noose' | 'soul' | 'pind'};

export const Warrior: React.FC<WarriorProps> = ({who, pose = 'stand', anim, t, sil, expr = 'calm', look, seed = 0, blend, item}) => {
  const L = look || LOOKS[who] || LOOKS.soldier;
  const c = (x: string) => sil || x;
  const b = L.b || 1, H = L.h || 1;
  const P = POSES[pose] || POSES.stand;
  let fh = P.fh, bh = P.bh, wa = P.wa;
  const ph = t + seed * 0.37;
  // animations
  let arrowOn = pose === 'draw';
  if (anim === 'shoot' && pose === 'draw') {
    const k = (ph % 1.8) / 1.8;
    if (k < 0.62) bh = mix(HAND0.draw, P.bh, ease(k / 0.62));
    else if (k < 0.72) { bh = mix(P.bh, [-40, -14], (k - 0.62) / 0.1); arrowOn = false; }
    else { bh = mix([-40, -14], HAND0.draw, (k - 0.72) / 0.28); arrowOn = false; }
  }
  if (anim === 'swing' && (pose === 'raise' || pose === 'strike')) {
    const k = (ph % 1.6) / 1.6;
    const s = k < 0.35 ? ease(k / 0.35) : k < 0.5 ? 1 : 1 - ease((k - 0.5) / 0.5);
    fh = mix(POSES.raise.fh, POSES.strike.fh, s);
    bh = mix(POSES.raise.bh, POSES.strike.bh, s);
    wa = -35 + (118 + 35) * s;
  }
  const breathe = Math.sin(ph * 2.2) * 2.2;
  let ff0 = P.ff, bf0 = P.bf, danceLean = 0;
  if (blend) { const Q = POSES[blend.to]; const k = ease(Math.max(0, Math.min(1, blend.k))); fh = mix(fh, Q.fh, k); bh = mix(bh, Q.bh, k); ff0 = mix(P.ff, Q.ff, k); bf0 = mix(P.bf, Q.bf, k); }
  if (anim === 'dance') { // sways between the two dance mudras
    const k = (Math.sin(ph * 3) + 1) / 2;
    fh = mix(POSES.dance.fh, POSES.dance2.fh, k); bh = mix(POSES.dance.bh, POSES.dance2.bh, k);
    ff0 = mix(POSES.dance.ff, POSES.dance2.ff, k); bf0 = mix(POSES.dance.bf, POSES.dance2.bf, k);
    danceLean = -4 + 10 * k;
  }
  const lean = (anim === 'dance' ? danceLean : (P.lean || 0)) + (anim === 'swing' ? Math.sin(ph * 3.9) * 3 : 0) + (anim === 'run' ? 12 : 0);
  const hip: V = P.hip ? [P.hip[0], P.hip[1] * H] : [0, -246 * H];
  let ff = ff0, bf = bf0;
  if (anim === 'run') {
    const k = Math.sin(ph * 10);
    ff = [P.ff[0] + 46 * k, k > 0 ? -30 * k : 0];
    bf = [P.bf[0] - 46 * k, k < 0 ? 30 * k : 0];
    fh = [fh[0] - 60 * k, fh[1] - 40]; bh = [bh[0] + 60 * k, bh[1] - 40];
  }
  if (anim === 'walk') {
    const k = Math.sin(ph * 5);
    ff = [P.ff[0] + 22 * k, k > 0 ? -10 * k : 0];
    bf = [P.bf[0] - 22 * k, k < 0 ? 10 * k : 0];
  }
  const SC = add(hip, rot([0, -140 * H + breathe], lean));
  const FS = add(SC, rot([38 * b, 8], lean)), BS = add(SC, rot([-32 * b, 6], lean));
  const HC = add(SC, rot([8, -64 * H], lean));
  const tilt = (P.tilt || 0) + (expr === 'sad' ? 8 : 0);
  const UA = 88 * H, FA = 86 * H, TH = 128 * H, SH = 124 * H;
  const [fE, fHd] = ik(FS, add(SC, [fh[0] * H, fh[1] * H]), UA, FA, pose === 'roar' || pose === 'wheel' || pose === 'raise' || pose === 'dance' || pose === 'dance2' || pose === 'crown' ? -1 : 1);
  const [bE, bHd] = ik(BS, add(SC, [bh[0] * H, bh[1] * H]), UA, FA, pose === 'draw' ? 1 : pose === 'roar' || pose === 'wheel' ? 1 : 1);
  const FH: V = add(hip, [12 * b, 0]), BH: V = add(hip, [-12 * b, 0]);
  const [fK, fFt] = ik(FH, ff, TH, SH, -1);
  const [bK, bFt] = ik(BH, bf, TH, SH, pose === 'kneel' ? -1 : -1);
  const skin = c(L.skin), shade = sil || darken(L.skin, 0.8), cloth = c(L.cloth), cloth2 = c(L.cloth2);
  const gold = c(L.crownC || GOLD), ink = sil ? sil : INK;
  const sway = Math.sin(ph * 1.7) * 6;
  const weaponHand = P.wh === 'b' ? bHd : fHd;
  const wAngle = wa ?? (L.wpn === 'mace' || L.wpn === 'club' ? -24 : L.wpn === 'sword' ? 150 : 0);

  const limb = (a: V, m: V, e: V, w1: number, w2: number, col: string) => (
    <g>
      <path d={`M${a[0]},${a[1]} L${m[0]},${m[1]} L${e[0]},${e[1]}`} stroke={ink} strokeWidth={w1 + 6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1={a[0]} y1={a[1]} x2={m[0]} y2={m[1]} stroke={col} strokeWidth={w1} strokeLinecap="round" />
      <line x1={m[0]} y1={m[1]} x2={e[0]} y2={e[1]} stroke={col} strokeWidth={w2} strokeLinecap="round" />
    </g>
  );
  const arm = (S: V, E: V, Hd: V, col: string, front: boolean) => (
    <g>
      {limb(S, E, Hd, 30 * Math.min(b, 1.3), 25 * Math.min(b, 1.3), col)}
      {!L.female && <circle cx={mix(S, E, 0.45)[0]} cy={mix(S, E, 0.45)[1]} r={9 * b} fill={gold} stroke={ink} strokeWidth={2} />}
      <circle cx={mix(E, Hd, 0.82)[0]} cy={mix(E, Hd, 0.82)[1]} r={10} fill={gold} stroke={ink} strokeWidth={2} />
      <circle cx={Hd[0]} cy={Hd[1]} r={15 * Math.min(b, 1.25)} fill={col} stroke={ink} strokeWidth={3} />
      {front && L.fireHand && !sil && <g>
        <circle cx={Hd[0]} cy={Hd[1]} r={44 + 8 * Math.sin(ph * 9)} fill="#ff6a1a" opacity={0.35} />
        <circle cx={Hd[0]} cy={Hd[1]} r={28 + 5 * Math.sin(ph * 13)} fill="#ffb03a" opacity={0.55} />
        {[0, 1, 2].map(i => <path key={i} d={`M${Hd[0] - 12 + i * 12},${Hd[1] - 8} Q${Hd[0] - 18 + i * 12},${Hd[1] - 40 - 10 * Math.sin(ph * 10 + i)} ${Hd[0] - 6 + i * 12 + 6 * Math.sin(ph * 7 + i)},${Hd[1] - 62 - 12 * Math.sin(ph * 11 + i * 2)}`} stroke="#ffe08a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />)}
      </g>}
      {front && (pose === 'curse') && <circle cx={Hd[0]} cy={Hd[1]} r={26 + 6 * Math.sin(ph * 8)} fill={sil ? 'none' : '#ffe9a0'} opacity={0.6} />}
    </g>
  );
  const leg = (Hp: V, K: V, Ft: V, col: string, cl: string) => (
    <g>
      {limb(K, mix(K, Ft, 0.5), Ft, 27 * Math.min(b, 1.3), 24 * Math.min(b, 1.3), col)}
      <path d={`M${Ft[0] - 14},${Ft[1]} Q${Ft[0] + 4},${Ft[1] - 16} ${Ft[0] + 30},${Ft[1] - 2} L${Ft[0] + 30},${Ft[1] + 4} L${Ft[0] - 14},${Ft[1] + 4} Z`} fill={col} stroke={ink} strokeWidth={3} />
      <line x1={Ft[0] - 12} y1={Ft[1] - 12} x2={Ft[0] + 10} y2={Ft[1] - 14} stroke={gold} strokeWidth={4} />
      {/* dhoti over the thigh */}
      <line x1={Hp[0]} y1={Hp[1]} x2={K[0]} y2={K[1]} stroke={ink} strokeWidth={58 * Math.min(b, 1.3)} strokeLinecap="round" />
      <line x1={Hp[0]} y1={Hp[1]} x2={K[0]} y2={K[1]} stroke={cl} strokeWidth={52 * Math.min(b, 1.3)} strokeLinecap="round" />
      <line x1={mix(Hp, K, 0.92)[0] - 20} y1={mix(Hp, K, 0.92)[1]} x2={mix(Hp, K, 0.92)[0] + 20} y2={mix(Hp, K, 0.92)[1]} stroke={cloth2} strokeWidth={6} strokeLinecap="round" />
    </g>
  );

  // torso outline points
  const tp = (v: V) => add(hip, rot(v, lean));
  const shW = 48 * b, waW = 36 * b;
  const sL = tp([-shW, -140 * H + breathe]), sR = tp([shW + 4, -140 * H + breathe]);
  const wL = tp([-waW, -20]), wR = tp([waW + 2, -20]);
  const chest = tp([shW + 14, -96 * H]);
  const torsoD = `M${sL[0]},${sL[1]} Q${SC[0]},${SC[1] - 10} ${sR[0]},${sR[1]} Q${chest[0]},${chest[1]} ${wR[0]},${wR[1]} L${wL[0]},${wL[1]} Q${tp([-shW - 6, -80])[0]},${tp([-shW - 6, -80])[1]} ${sL[0]},${sL[1]} Z`;

  const weapon = (Hd: V, ang: number) => {
    const d: V = [Math.sin((ang * Math.PI) / 180), -Math.cos((ang * Math.PI) / 180)];
    const at = (k: number): V => [Hd[0] + d[0] * k, Hd[1] + d[1] * k];
    const tf = `translate(${Hd[0]} ${Hd[1]}) rotate(${ang})`;
    switch (L.wpn) {
      case 'mace': case 'club': {
        const club = L.wpn === 'club';
        return (
          <g transform={tf}>
            <rect x={-6} y={-150} width={12} height={180} rx={5} fill={c(club ? '#5a3a1e' : '#7a4a1c')} stroke={ink} strokeWidth={3} />
            {club ? <path d="M-24,-150 Q-30,-215 0,-232 Q30,-215 24,-150 Z" fill={c('#6b4423')} stroke={ink} strokeWidth={3} />
              : <g>
                <circle cx={0} cy={-178} r={40} fill={gold} stroke={ink} strokeWidth={3} />
                {[-24, 0, 24].map(x => <line key={x} x1={x} y1={-212} x2={x} y2={-144} stroke={c(GOLD2)} strokeWidth={4} />)}
                <path d="M-8,-216 L0,-238 L8,-216 Z" fill={gold} stroke={ink} strokeWidth={2} />
              </g>}
          </g>
        );
      }
      case 'sword': return (
        <g transform={tf}>
          <path d="M-6,-12 L-6,-140 L0,-158 L6,-140 L6,-12 Z" fill={c('#dfe6ee')} stroke={ink} strokeWidth={3} />
          <rect x={-18} y={-14} width={36} height={8} rx={3} fill={gold} stroke={ink} strokeWidth={2} />
          <rect x={-4} y={-6} width={8} height={26} fill={c('#5a3a1e')} />
        </g>
      );
      case 'spear': return (
        <g transform={tf}>
          <rect x={-4} y={-230} width={8} height={320} fill={c('#7a4a1c')} stroke={ink} strokeWidth={2} />
          <path d="M0,-280 Q14,-250 6,-226 L-6,-226 Q-14,-250 0,-280 Z" fill={c('#dfe6ee')} stroke={ink} strokeWidth={3} />
        </g>
      );
      case 'axe': return (
        <g transform={tf}>
          <rect x={-5} y={-200} width={10} height={260} fill={c('#6b4423')} stroke={ink} strokeWidth={2} />
          <path d="M4,-205 Q70,-210 74,-150 Q50,-168 4,-160 Z" fill={c('#cfd6de')} stroke={ink} strokeWidth={3} />
        </g>
      );
      case 'trishul': return (
        <g transform={tf}>
          <rect x={-4} y={-260} width={8} height={360} fill={c('#c9c2b0')} stroke={ink} strokeWidth={2} />
          <path d="M0,-320 L8,-262 L-8,-262 Z M-40,-300 Q-40,-262 0,-258 Q40,-262 40,-300 Q30,-272 0,-270 Q-30,-272 -40,-300 Z" fill={c('#dfe6ee')} stroke={ink} strokeWidth={3} />
          <ellipse cx={0} cy={-232} rx={14} ry={10} fill={c('#c58b4a')} stroke={ink} strokeWidth={2} />
        </g>
      );
      case 'vajra': return (
        <g transform={tf}>
          <rect x={-6} y={-40} width={12} height={80} rx={4} fill={gold} stroke={ink} strokeWidth={2} />
          {[-1, 1].map(s => <path key={s} d={`M0,${s * 40} L-16,${s * 70} L0,${s * 62} L16,${s * 70} Z`} fill={gold} stroke={ink} strokeWidth={2} />)}
          {!sil && <circle cx={0} cy={0} r={46 + 6 * Math.sin(ph * 6)} fill="#bfe6ff" opacity={0.25} />}
        </g>
      );
      case 'plough': return (
        <g transform={tf}>
          <rect x={-5} y={-220} width={10} height={280} fill={c('#6b4423')} stroke={ink} strokeWidth={2} />
          <path d="M0,-220 Q50,-240 60,-200 Q40,-212 6,-196 Z" fill={gold} stroke={ink} strokeWidth={3} />
        </g>
      );
      case 'bow': case 'bow3': {
        const drawn = pose === 'draw';
        const top: V = at(-170), bot: V = at(170);
        const ctrl: V = [Hd[0] + 70, Hd[1]];
        const str: V = drawn ? (P.wh === 'b' ? Hd : bHd) : mix(top, bot, 0.5);
        return (
          <g>
            <path d={`M${top[0]},${top[1]} Q${ctrl[0]},${ctrl[1]} ${bot[0]},${bot[1]}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d={`M${top[0]},${top[1]} Q${ctrl[0]},${ctrl[1]} ${bot[0]},${bot[1]}`} stroke={c(L.wpn === 'bow' && who === 'arjun' ? '#e8b43c' : '#8a5a2a')} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M${top[0]},${top[1]} L${str[0]},${str[1]} L${bot[0]},${bot[1]}`} stroke={c('#f3ead0')} strokeWidth={2} fill="none" />
            {drawn && arrowOn && <g>
              <line x1={bHd[0] - 6} y1={bHd[1]} x2={Hd[0] + 70} y2={Hd[1] - 2} stroke={c('#6b4423')} strokeWidth={4} />
              <path d={`M${Hd[0] + 86},${Hd[1] - 2} L${Hd[0] + 66},${Hd[1] - 10} L${Hd[0] + 66},${Hd[1] + 6} Z`} fill={c('#dfe6ee')} stroke={ink} strokeWidth={1.5} />
            </g>}
            {L.wpn === 'bow3' && !drawn && [0, 1, 2].map(i => (
              <line key={i} x1={Hd[0] - 30 - i * 10} y1={Hd[1] - 120} x2={Hd[0] - 30 - i * 10} y2={Hd[1] + 40} stroke={c('#d84a4a')} strokeWidth={4} />
            ))}
          </g>
        );
      }
      case 'chakra': {
        const p = add(Hd, [0, -46]);
        return (
          <g transform={`translate(${p[0]} ${p[1]}) rotate(${ph * 400})`}>
            {!sil && <circle r={52} fill="#ffe9a0" opacity={0.3} />}
            <circle r={34} fill={gold} stroke={ink} strokeWidth={3} />
            <circle r={12} fill={c('#fff4c8')} />
            {Array.from({length: 12}).map((_, i) => <path key={i} d="M0,-34 L6,-46 L-6,-46 Z" fill={gold} transform={`rotate(${i * 30})`} />)}
          </g>
        );
      }
      default: return null;
    }
  };

  const heldWeapon = pose === 'wheel' ? null : pose === 'sit' ? null : weapon(weaponHand, wAngle);
  const behindWeapon = P.wh === 'b';

  // head
  const head = (
    <g transform={`translate(${HC[0]} ${HC[1]}) rotate(${tilt + lean * 0.3})`}>
      {L.halo && !sil && (
        <g>
          <circle r={96} fill={L.halo} opacity={0.22 + 0.06 * Math.sin(ph * 2)} />
          <circle r={70} fill="none" stroke={L.halo} strokeWidth={5} opacity={0.75} />
          {L.sun && Array.from({length: 16}).map((_, i) => (
            <path key={i} d="M-7,-78 L0,-108 L7,-78 Z" fill={L.halo} transform={`rotate(${i * 22.5 + ph * 12})`} opacity={0.85} />
          ))}
        </g>
      )}
      {/* hair behind */}
      {L.vanara && <path d="M-26,-36 Q-52,-14 -40,16 Q-34,30 -20,26 Q-30,0 -10,-30 Z" fill={c(L.hair)} stroke={ink} strokeWidth={2} />}
      {L.crown !== 'horns' && !L.vanara && (
        L.female
          ? <path d={`M-30,-20 Q-50,40 -36,${110 + sway} Q-10,120 0,96 Q-12,40 -6,-10 Z`} fill={c(L.hair)} stroke={ink} strokeWidth={2} />
          : <path d={`M-28,-30 Q-58,10 -50,${64 + sway} Q-40,${86 + sway} -18,70 Q-26,30 -6,-4 Z`} fill={c(L.hair)} stroke={ink} strokeWidth={2} />
      )}
      {L.crown === 'horns' && <path d={`M-40,-20 L-58,-46 L-36,-38 L-46,-70 L-22,-44 L-16,-78 L0,-46 L14,-80 L20,-44 L38,-64 L34,-28 Z`} fill={c(L.hair)} stroke={ink} strokeWidth={2} />}
      {/* neck */}
      <rect x={-12} y={28} width={26} height={30} fill={skin} />
      {/* face */}
      <path d="M-30,-8 Q-32,-44 0,-46 Q34,-46 36,-10 Q40,6 36,14 Q32,36 12,44 Q-14,48 -26,30 Q-34,14 -30,-8 Z" fill={skin} stroke={ink} strokeWidth={3} />
      {L.vanara && <g>
        <path d="M-6,-30 Q22,-40 34,-18 Q40,-2 30,4 Q14,0 4,6 Q-10,-8 -6,-30 Z" fill={c(L.muzzle || '#f2cf9e')} />
        <ellipse cx={30} cy={18} rx={22} ry={19} fill={c(L.muzzle || '#f2cf9e')} stroke={ink} strokeWidth={2.5} />
      </g>}
      {/* ear + earring */}
      <ellipse cx={-14} cy={2} rx={7} ry={11} fill={shade} stroke={ink} strokeWidth={2} />
      {L.kundal && <circle cx={-14} cy={22} r={L.sun ? 10 : 7} fill={sil ? sil : L.sun ? '#ffe066' : GOLD} stroke={ink} strokeWidth={2} />}
      {L.kundal && L.sun && !sil && <circle cx={-14} cy={22} r={18} fill="#ffe066" opacity={0.35} />}
      {/* eye, brow */}
      {!sil && <g>
        {expr === 'sleep' ? <path d="M8,-6 Q18,2 28,-6" stroke="#1a0f0a" strokeWidth={3.2} fill="none" strokeLinecap="round" /> : <g>
        <path d="M8,-6 Q18,-14 28,-6 Q18,0 8,-6 Z" fill={L.fangs ? '#ffd23a' : '#fff'} />
        <circle cx={20} cy={-6} r={3.6} fill={L.fangs ? '#c0141a' : '#1a0f0a'} /></g>}
        <path d={expr === 'angry' ? 'M4,-22 L30,-12' : expr === 'sad' ? 'M4,-14 L30,-20' : 'M4,-18 Q16,-24 30,-17'} stroke={c(L.beard && L.hair !== '#1a1210' ? L.hair : '#1a0f0a')} strokeWidth={4} strokeLinecap="round" fill="none" />
        {L.vanara ? <g><circle cx={41} cy={10} r={2.6} fill={ink} /><circle cx={34} cy={11} r={2.6} fill={ink} /></g>
          : <path d="M34,-4 L41,10 L33,13" stroke={ink} strokeWidth={2.5} fill="none" strokeLinejoin="round" />}
        <path d={L.vanara ? (expr === 'angry' ? 'M20,28 L42,26' : expr === 'sad' ? 'M22,30 Q31,25 42,30' : 'M20,26 Q31,33 42,25') : expr === 'angry' ? 'M16,26 L30,24' : expr === 'sad' ? 'M16,26 Q23,22 30,26' : 'M16,24 Q23,28 30,23'} stroke="#5a2018" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* tilak / bindi */}
        {L.female ? <circle cx={18} cy={-28} r={3.5} fill="#c4161c" /> : <path d="M15,-42 L18,-26 L21,-42" stroke="#d4381e" strokeWidth={3} fill="none" />}
        {L.gem && <g><circle cx={16} cy={-30} r={22 + 4 * Math.sin(ph * 5)} fill="#8ff3ff" opacity={0.35} /><path d="M16,-38 L23,-30 L16,-22 L9,-30 Z" fill="#7ef0ff" stroke="#fff" strokeWidth={1.5} /></g>}
        {L.fangs && <path d="M18,32 L21,42 L24,32 Z M26,31 L29,40 L31,30 Z" fill="#fff" />}
      </g>}
      {L.beard && <path d={`M-22,18 Q-22,${70 + sway * 0.4} 8,${82} Q30,70 36,16 Q24,36 10,38 Q-8,40 -22,18 Z`} fill={c(L.beard)} stroke={ink} strokeWidth={2} />}
      {L.stache && !L.female && !L.young && !L.vanara && <path d="M14,18 Q24,12 36,18 Q40,24 34,24 Q26,18 18,22 Z" fill={c(L.beard || L.hair)} />}
      {/* crown */}
      {L.crown === 'mukut' && (
        <g>
          <path d="M-30,-34 L-26,-70 L-14,-58 L0,-92 L14,-58 L26,-72 L32,-34 Q0,-44 -30,-34 Z" fill={gold} stroke={ink} strokeWidth={3} />
          <rect x={-31} y={-40} width={64} height={10} rx={4} fill={c(GOLD2)} stroke={ink} strokeWidth={2} />
          <circle cx={1} cy={-58} r={6} fill={c('#d32f2f')} />
        </g>
      )}
      {L.crown === 'kirita' && (
        <g>
          <path d="M-28,-36 L-18,-104 L0,-128 L18,-104 L30,-36 Q0,-46 -28,-36 Z" fill={gold} stroke={ink} strokeWidth={3} />
          <path d="M-20,-70 L20,-70 M-16,-96 L16,-96" stroke={c(GOLD2)} strokeWidth={4} />
          <circle cx={0} cy={-60} r={7} fill={c('#1e88e5')} />
          {L.peacock && <g transform={`rotate(${20 + sway} 8 -110)`}>
            <path d="M8,-110 Q40,-160 20,-196 Q0,-160 8,-110 Z" fill={c('#2e7d32')} stroke={ink} strokeWidth={2} />
            <ellipse cx={22} cy={-176} rx={10} ry={13} fill={c('#1565c0')} />
            <circle cx={22} cy={-176} r={5} fill={c('#ffd54f')} />
          </g>}
        </g>
      )}
      {L.crown === 'band' && <rect x={-31} y={-36} width={64} height={11} rx={5} fill={gold} stroke={ink} strokeWidth={2} />}
      {(L.crown === 'jata' || L.crown === 'bun') && (
        <g>
          <path d="M-31,-22 Q-30,-50 0,-50 Q32,-50 34,-22 Q10,-36 -31,-22 Z" fill={c(L.hair)} stroke={ink} strokeWidth={2} />
          {L.crown === 'jata' ? <g>
            <ellipse cx={-2} cy={-66} rx={20} ry={24} fill={c(L.hair)} stroke={ink} strokeWidth={2} />
            <path d="M-14,-56 Q-2,-80 12,-56" stroke={c(darken(L.hair, 0.8))} strokeWidth={3} fill="none" />
            {L.moon && <path d="M8,-86 Q30,-76 18,-56 Q24,-74 8,-86 Z" fill={c('#fffbe0')} />}
          </g> : <circle cx={-30} cy={-24} r={18} fill={c(L.hair)} stroke={ink} strokeWidth={2} />}
        </g>
      )}
    </g>
  );

  // cloth over the hips (dhoti) or a long skirt (saree)
  const pelvis = L.female
    ? <path d={`M${wL[0] - 6},${wL[1]} L${wR[0] + 6},${wR[1]} Q${wR[0] + 40},${-40} ${wR[0] + 46 + sway * 0.4},0 L${wL[0] - 30},0 Q${wL[0] - 24},-60 ${wL[0] - 6},${wL[1]} Z`} fill={cloth} stroke={ink} strokeWidth={3} />
    : <path d={`M${wL[0] - 4},${wL[1]} L${wR[0] + 4},${wR[1]} L${FH[0] + 30 * b},${FH[1] + 28} L${BH[0] - 30 * b},${BH[1] + 28} Z`} fill={L.tiger ? c('#e0902a') : cloth} stroke={ink} strokeWidth={3} />;

  const tail = L.vanara ? (() => {
    const w = Math.sin(ph * 1.9) * 14;
    const a: V = add(hip, [-26 * b, -30]);
    const tip: V = add(hip, [-150 + w, -330 * H]);
    const d = `M${a[0]},${a[1]} C${a[0] - 150},${a[1] + 10} ${a[0] - 190 + w},${a[1] - 160} ${tip[0] - 20},${tip[1] + 40} S${tip[0] + 40},${tip[1] - 30} ${tip[0] + 50},${tip[1] + 10}`;
    const end: V = [tip[0] + 50, tip[1] + 10];
    return (
      <g>
        <path d={d} stroke={ink} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={d} stroke={c(L.skin)} strokeWidth={15} fill="none" strokeLinecap="round" />
        {L.tailFire && !sil && <g transform={`translate(${end[0]} ${end[1]})`}>
          <circle r={70 + 8 * Math.sin(ph * 9)} fill="#ff8a2a" opacity={0.3} />
          {[0, 1, 2, 3].map(i => {
            const h = 80 + 26 * Math.sin(ph * 11 + i * 1.7), wd = 30 - i * 6;
            return <path key={i} d={`M${-wd},10 Q${-wd * 0.7},${-h * 0.5} ${Math.sin(ph * 8 + i) * 10},${-h} Q${wd * 0.7},${-h * 0.5} ${wd},10 Z`} fill={['#c62828', '#ef6c00', '#ffa726', '#ffe082'][i]} />;
          })}
        </g>}
      </g>
    );
  })() : null;

  return (
    <g>
      {tail}
      {/* scarf end flowing behind */}
      {!L.female && <path d={`M${BS[0]},${BS[1] + 4} Q${BS[0] - 60},${BS[1] + 60 + sway} ${BS[0] - 90 + sway * 2},${BS[1] + 150} L${BS[0] - 70 + sway * 2},${BS[1] + 160} Q${BS[0] - 30},${BS[1] + 70} ${BS[0] + 10},${BS[1] + 20} Z`} fill={cloth2} stroke={ink} strokeWidth={2} opacity={0.95} />}
      {behindWeapon && heldWeapon}
      {arm(BS, bE, bHd, shade, false)}
      {!L.female && leg(BH, bK, bFt, shade, sil || darken(L.cloth, 0.85))}
      {!L.female && leg(FH, fK, fFt, skin, cloth)}
      {L.female && <g>{leg(BH, bK, bFt, shade, cloth)}{leg(FH, fK, fFt, skin, cloth)}</g>}
      {pelvis}
      {L.tiger && !sil && [0, 1, 2].map(i => <path key={i} d={`M${wL[0] + 10 + i * 22},${wL[1] + 6} l8,20`} stroke="#3a2010" strokeWidth={5} />)}
      {/* front pleat */}
      {!L.female && <path d={`M${hip[0] + 4},${hip[1] - 10} L${hip[0] + 16 + sway * 0.3},${hip[1] + 96 * H} L${hip[0] - 6 + sway * 0.3},${hip[1] + 96 * H} Z`} fill={cloth2} stroke={ink} strokeWidth={2} />}
      {/* torso */}
      <path d={torsoD} fill={L.female ? cloth2 : skin} stroke={ink} strokeWidth={3} />
      {L.armour && (
        <g>
          {L.glowArmour && !sil && <path d={torsoD} fill="#ffe27a" opacity={0.25 + 0.1 * Math.sin(ph * 3)} transform={`translate(${SC[0]} ${SC[1]}) scale(1.08) translate(${-SC[0]} ${-SC[1]})`} />}
          <path d={`M${tp([-shW + 8, -128])[0]},${tp([-shW + 8, -128])[1]} L${tp([shW + 4, -128])[0]},${tp([shW + 4, -128])[1]} Q${tp([shW + 12, -80])[0]},${tp([shW + 12, -80])[1]} ${tp([waW - 2, -34])[0]},${tp([waW - 2, -34])[1]} L${tp([-waW + 4, -34])[0]},${tp([-waW + 4, -34])[1]} Z`}
            fill={c(L.armour)} stroke={sil ? sil : GOLD} strokeWidth={4} />
          <path d={`M${tp([0, -124])[0]},${tp([0, -124])[1]} L${tp([0, -40])[0]},${tp([0, -40])[1]} M${tp([-shW + 14, -90])[0]},${tp([-shW + 14, -90])[1]} L${tp([shW, -90])[0]},${tp([shW, -90])[1]}`} stroke={c(darken(L.armour, 0.75))} strokeWidth={3} />
        </g>
      )}
      {/* sash across the chest */}
      {!L.armour && !L.female && <path d={`M${tp([-shW + 6, -138])[0]},${tp([-shW + 6, -138])[1]} L${tp([-shW + 26, -138])[0]},${tp([-shW + 26, -138])[1]} L${tp([waW, -24])[0]},${tp([waW, -24])[1]} L${tp([waW - 22, -24])[0]},${tp([waW - 22, -24])[1]} Z`} fill={cloth2} stroke={ink} strokeWidth={2} />}
      {L.thread && <path d={`M${tp([-shW + 14, -136])[0]},${tp([-shW + 14, -136])[1]} L${tp([waW - 4, -26])[0]},${tp([waW - 4, -26])[1]}`} stroke={c('#fff6dc')} strokeWidth={2.5} />}
      {/* belt */}
      <path d={`M${wL[0]},${wL[1]} L${wR[0]},${wR[1]}`} stroke={gold} strokeWidth={9} strokeLinecap="round" />
      {/* necklace */}
      <path d={`M${tp([-20, -136])[0]},${tp([-20, -136])[1]} Q${tp([10, -104])[0]},${tp([10, -104])[1]} ${tp([34, -134])[0]},${tp([34, -134])[1]}`} stroke={gold} strokeWidth={5} fill="none" />
      {(who === 'krishna') && <path d={`M${tp([-24, -136])[0]},${tp([-24, -136])[1]} Q${tp([14, -40])[0]},${tp([14, -40])[1]} ${tp([40, -134])[0]},${tp([40, -134])[1]}`} stroke={c('#e8f5a0')} strokeWidth={8} strokeDasharray="6 5" fill="none" />}
      {L.snake && !sil && <path d={`M${tp([-22, -132])[0]},${tp([-22, -132])[1]} Q${tp([10, -96])[0]},${tp([10, -96])[1]} ${tp([38, -132])[0]},${tp([38, -132])[1]} q8,-12 14,-4`} stroke="#3f7f4a" strokeWidth={8} fill="none" strokeLinecap="round" />}
      {head}
      {!behindWeapon && pose !== 'draw' && heldWeapon}
      {pose === 'draw' && heldWeapon}
      {item && !sil && <Held item={item} at={fHd} t={ph} />}
      {arm(FS, fE, fHd, skin, true)}
      {pose === 'wheel' && <WheelProp x={(fHd[0] + bHd[0]) / 2} y={(fHd[1] + bHd[1]) / 2 - 64} sil={sil} t={ph} />}
      {pose === 'sit' && L.wpn !== 'none' && <g transform={`translate(${130} ${-6}) rotate(${L.wpn.startsWith('bow') ? 90 : 96})`} opacity={0.95}>{weapon([0, 0], 0)}</g>}
    </g>
  );
};

// Small props held in the front hand. Drawn before the arm so the fingers (hand circle) overlap them.
const Held: React.FC<{item: string; at: V; t: number}> = ({item, at, t}) => {
  const [x, y] = at;
  if (item === 'scroll') return (
    <g transform={`translate(${x + 6} ${y - 10}) rotate(-12)`}>
      <circle r={70 + 6 * Math.sin(t * 4)} fill="#ffe7a0" opacity={0.28} />
      <rect x={-30} y={-58} width={60} height={104} fill="#f6e3b4" stroke={INK} strokeWidth={3} />
      {[-36, -20, -4, 12, 28].map(k => <line key={k} x1={-18} y1={k} x2={18} y2={k} stroke="#a0703a" strokeWidth={3} />)}
      <rect x={-38} y={-68} width={76} height={16} rx={8} fill="#b9791c" stroke={INK} strokeWidth={3} />
      <rect x={-38} y={40} width={76} height={16} rx={8} fill="#b9791c" stroke={INK} strokeWidth={3} />
    </g>
  );
  if (item === 'letter') return (
    <g transform={`translate(${x + 8} ${y - 4}) rotate(-8)`}>
      <circle r={62 + 6 * Math.sin(t * 4)} fill="#ffd27a" opacity={0.3} />
      <rect x={-24} y={-46} width={48} height={92} rx={22} fill="#f3dca4" stroke={INK} strokeWidth={3} />
      <rect x={-27} y={-8} width={54} height={14} fill="#c62828" stroke={INK} strokeWidth={2} />
      <circle cx={0} cy={-1} r={13} fill="#a31515" stroke={INK} strokeWidth={2} />
    </g>
  );
  if (item === 'diya') return (
    <g transform={`translate(${x + 10} ${y - 18})`}>
      <circle cy={-30} r={56 + 6 * Math.sin(t * 7)} fill="#ffb347" opacity={0.3} />
      <path d="M-34,0 Q0,30 34,0 Z" fill="#c4622a" stroke={INK} strokeWidth={3} />
      <path d={`M-8,-2 Q-6,-30 ${2 * Math.sin(t * 9)},-46 Q8,-30 8,-2 Z`} fill="#ffd54f" />
    </g>
  );
  if (item === 'pouch' || item === 'coin') return (
    <g transform={`translate(${x + 6} ${y + 6})`}>
      <circle r={50 + 5 * Math.sin(t * 5)} fill="#ffd54f" opacity={0.25} />
      {item === 'pouch' ? <g><path d="M-30,0 Q-36,44 0,46 Q36,44 30,0 Q14,-12 0,-10 Q-14,-12 -30,0 Z" fill="#8a5a2a" stroke={INK} strokeWidth={3} />
        <path d="M-12,-10 L-16,-26 M12,-10 L16,-26" stroke={INK} strokeWidth={3} /><circle cx={0} cy={-30} r={9} fill="#f2b636" stroke={INK} strokeWidth={2} /></g>
        : <g>{[0, 1, 2].map(i => <ellipse key={i} cx={i * 6 - 6} cy={-i * 9} rx={20} ry={8} fill="#f2b636" stroke={INK} strokeWidth={2} />)}</g>}
    </g>
  );
  if (item === 'cloth') return ( // the torn half of a plain sari, held out
    <g transform={`translate(${x} ${y})`}>
      <circle r={70} fill="#fff4d6" opacity={0.18 + 0.06 * Math.sin(t * 4)} />
      <path d={`M-10,-14 Q40,${-24 + 6 * Math.sin(t * 3)} 90,-6 L104,${70 + 8 * Math.sin(t * 2.4)} Q50,${84 + 6 * Math.sin(t * 3)} 4,64 Z`} fill="#e6dcc4" stroke={INK} strokeWidth={3} />
      <path d={`M6,52 Q50,${66 + 6 * Math.sin(t * 3)} 102,58`} stroke="#8a6a4a" strokeWidth={6} fill="none" />
      <path d="M96,-2 l8,12 l-6,10 l8,12 l-6,12 l8,14" stroke={INK} strokeWidth={2} fill="none" />
    </g>
  );
  if (item === 'book') return ( // Chitragupt's ledger, open
    <g transform={`translate(${x + 4} ${y - 6}) rotate(-10)`}>
      <circle r={70 + 5 * Math.sin(t * 3)} fill="#ffe7a0" opacity={0.22} />
      <path d="M0,-40 L-62,-48 L-62,30 L0,38 Z" fill="#f6e3b4" stroke={INK} strokeWidth={3} />
      <path d="M0,-40 L62,-48 L62,30 L0,38 Z" fill="#fbecc6" stroke={INK} strokeWidth={3} />
      <path d="M-66,-46 L-66,36 L0,44 L66,36 L66,-46" fill="none" stroke="#8e1e22" strokeWidth={6} />
      {[-26, -12, 2, 16].map(k => <g key={k}><line x1={-52} y1={k} x2={-10} y2={k + 3} stroke="#a0703a" strokeWidth={2.5} /><line x1={10} y1={k + 3} x2={52} y2={k} stroke="#a0703a" strokeWidth={2.5} /></g>)}
    </g>
  );
  if (item === 'noose') return ( // the yama-pash: a loop of rope
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0,0 Q${-10 + 4 * Math.sin(t * 2)},50 6,90`} stroke="#8a6a3a" strokeWidth={7} fill="none" />
      <ellipse cx={8} cy={118} rx={30} ry={34} stroke="#8a6a3a" strokeWidth={7} fill="none" />
      <ellipse cx={8} cy={118} rx={30} ry={34} stroke="#c9a46a" strokeWidth={2} fill="none" strokeDasharray="6 6" />
    </g>
  );
  if (item === 'soul') return ( // a thumb-sized flame of life (Satyavan's prana)
    <g transform={`translate(${x + 6} ${y - 30})`}>
      <circle r={44 + 6 * Math.sin(t * 5)} fill="#bfe6ff" opacity={0.35} />
      <path d={`M0,22 Q-20,6 -6,-20 Q${2 * Math.sin(t * 8)},-40 6,-20 Q20,6 0,22 Z`} fill="#eaf6ff" stroke="#9fd0ff" strokeWidth={3} />
    </g>
  );
  if (item === 'pind') return ( // leaf plate with rice balls
    <g transform={`translate(${x + 8} ${y - 4})`}>
      <ellipse rx={52} ry={16} fill="#3f8a3a" stroke={INK} strokeWidth={3} />
      {[-24, 0, 24].map(k => <circle key={k} cx={k} cy={-14} r={13} fill="#f4efe2" stroke="#b9a98a" strokeWidth={2} />)}
    </g>
  );
  return ( // garland of marigolds hanging from the hand
    <g transform={`translate(${x} ${y})`}>
      {Array.from({length: 13}).map((_, i) => {
        const a = (i / 12) * Math.PI;
        return <circle key={i} cx={60 * Math.cos(a) - 0} cy={70 * Math.sin(a)} r={11} fill={i % 2 ? '#ff9800' : '#ffc107'} stroke="#8a4a00" strokeWidth={1.5} />;
      })}
    </g>
  );
};

export const WheelProp: React.FC<{x: number; y: number; r?: number; sil?: string; t: number; spin?: boolean}> = ({x, y, r = 72, sil, t, spin}) => (
  <g transform={`translate(${x} ${y}) rotate(${spin ? t * 200 : 8})`}>
    <circle r={r} fill="none" stroke={INK} strokeWidth={22} />
    <circle r={r} fill="none" stroke={sil || '#8a5a2a'} strokeWidth={15} />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-r} stroke={sil || '#8a5a2a'} strokeWidth={7} transform={`rotate(${i * 45})`} />)}
    <circle r={16} fill={sil || GOLD} stroke={INK} strokeWidth={3} />
  </g>
);

export function darken(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// A character placed in a 1920x1080 scene: x = 0..1 of the width, feet on the ground line.
export const GROUND = 930;
export const Placed: React.FC<{who: string; x: number; s?: number; pose?: Pose; flip?: boolean; anim?: string; t: number; expr?: any; sil?: string; op?: number; seed?: number; y?: number; look?: Look; item?: WarriorProps['item']; blend?: WarriorProps['blend']}> =
  ({who, x, s = 1, pose = 'stand', flip, anim, t, expr, sil, op = 1, seed = 0, y = GROUND, look, item, blend}) => {
    const L = LOOKS[who] || LOOKS.soldier;
    const sc = s * 0.95 * (who === 'ghatotkach' || who.startsWith('daitya') ? 1.15 : 1);
    const walk = anim === 'walk' ? Math.min(1, t / 6) * 120 : 0;
    const down = pose === 'down';
    return (
      <g transform={`translate(${x * 1920 + (flip ? -walk : walk)} ${y}) scale(${flip ? -sc : sc} ${sc})`} opacity={op}>
        {/* soft contact shadow */}
        <ellipse cx={down ? -150 : 0} cy={4} rx={(down ? 260 : 110) * (L.b || 1)} ry={16} fill="#000" opacity={sil ? 0.15 : 0.3} />
        <g transform={down ? 'translate(-20 -26) rotate(-84)' : undefined}>
          <Warrior who={who} pose={down ? 'down' : pose} anim={anim} t={t} expr={down ? 'sad' : expr} sil={sil} seed={seed} look={look} item={item} blend={blend} />
        </g>
      </g>
    );
  };

// Head-and-shoulders portrait (for cards, boards, thumbnails). viewBox crops the upper body.
export const Portrait: React.FC<{who: string; size: number; t?: number; sil?: string; expr?: any; pose?: Pose}> = ({who, size, t = 0, sil, expr, pose = 'stand'}) => {
  const L = LOOKS[who] || LOOKS.soldier;
  const H = L.h || 1;
  const cy = -246 * H - 140 * H - 40 * H;
  return (
    <svg width={size} height={size} viewBox={`${-150} ${cy - 150} 300 300`} style={{overflow: 'visible'}}>
      <Warrior who={who} pose={pose} t={t} sil={sil} expr={expr} look={{...L, wpn: 'none'}} />
    </svg>
  );
};
