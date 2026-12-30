/**
 * 2D Pin-Jointed Truss Direct Stiffness Method (DSM) Physics Engine v4
 * Supports:
 * - 4 Engineering Materials: steel (標準鋼), cable (鋼索/只受拉), ibeam (工字鋼/高強), bamboo (竹籤桿/易挫屈)
 * - Tension-Only Cable Iteration (compressed cables go slack -> 0 kN & excluded from stiffness)
 * - Dynamic load overrides (for Disaster Event Cards: gust wind, moving truck, overload)
 * - Kinematic stability / Mechanism detection via pivoted Gaussian elimination
 * - Unloaded collinear degree-2 hinge condensation with Euler buckling (L -> 2L)
 * - Nodal FBD decomposition helper for interactive Method of Joints practice
 */
(function (global) {
  'use strict';

  const ZERO_FORCE_EPS = 0.15;
  const COLLINEAR_TOL = 1e-3;

  const MATERIALS = {
    steel: {
      id: 'steel',
      name: '標準鋼桿',
      short: '鋼桿',
      tMax: 165,
      buckleK: 1500,
      ea: 200000,
      tensionOnly: false,
      color: '#334155',
      inner: '#cbd5e1',
      width: 8.5,
      desc: '拉壓均衡的標準結構鋼桿'
    },
    cable: {
      id: 'cable',
      name: '高張力鋼索',
      short: '鋼索',
      tMax: 210,
      buckleK: 0,
      ea: 160000,
      tensionOnly: true,
      color: '#0369a1',
      inner: '#bae6fd',
      width: 4.5,
      desc: '抗拉極強，但只能受拉、受壓會立刻鬆弛（0 kN）！'
    },
    ibeam: {
      id: 'ibeam',
      name: '高強度工字鋼',
      short: '工字鋼',
      tMax: 270,
      buckleK: 3400,
      ea: 320000,
      tensionOnly: false,
      color: '#1e293b',
      inner: '#64748b',
      width: 12.5,
      desc: '超粗斷面慣性矩大，抗拉與抗挫屈極強'
    },
    bamboo: {
      id: 'bamboo',
      name: '細長竹籤桿',
      short: '竹籤',
      tMax: 115,
      buckleK: 420,
      ea: 110000,
      tensionOnly: false,
      color: '#a16207',
      inner: '#fde047',
      width: 5.5,
      desc: '輕巧但細長，受壓極易發生歐拉挫屈彎折！'
    }
  };

  function getMaterial(matId) {
    return MATERIALS[matId] || MATERIALS.steel;
  }

  function dist(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function calcCompressionLimit(props, effectiveLength) {
    if (props.tensionOnly) return 0;
    const tMax = props.tMax || 160;
    const buckleK = props.buckleK || 1500;
    const euler = buckleK / Math.max(0.25, effectiveLength * effectiveLength);
    return Math.min(tMax * 0.85, euler);
  }

  /**
   * Apply optional load overrides (from disaster cards) to a cloned node list.
   */
  function getEffectiveNodes(level, loadOverrides) {
    return level.nodes.map((n) => {
      const ov = loadOverrides && loadOverrides[n.id];
      return {
        ...n,
        fx: ov && ov.fx !== undefined ? ov.fx : (n.fx || 0),
        fy: ov && ov.fy !== undefined ? ov.fy : (n.fy || 0)
      };
    });
  }

  /**
   * Single linear DSM pass given active members (excluding removed & currently slack cables).
   */
  function solveLinearPass(nodes, activeOrigMembers, slackCableIds) {
    const nodeMap = new Map();
    nodes.forEach((n) => nodeMap.set(n.id, n));

    const workingMembers = activeOrigMembers.filter((m) => !slackCableIds.has(m.id));

    let workEdges = workingMembers.map((m) => {
      const a = nodeMap.get(m.n1);
      const b = nodeMap.get(m.n2);
      const mat = getMaterial(m.material);
      return {
        id: m.id,
        n1: m.n1,
        n2: m.n2,
        length: dist(a, b),
        origIds: [m.id],
        tMax: m.tMax || mat.tMax,
        buckleK: m.buckleK !== undefined ? m.buckleK : mat.buckleK,
        ea: m.ea || mat.ea,
        tensionOnly: Boolean(mat.tensionOnly),
        material: mat.id
      };
    });

    const inactiveNodes = new Set();
    const danglingMemberIds = new Set();
    const loadedDetachedNodes = [];

    const isLoaded = (n) => Math.abs(n.fx || 0) > 1e-6 || Math.abs(n.fy || 0) > 1e-6;
    const isSupported = (n) => Boolean(n.support);

    let changed = true;
    let iter = 0;
    while (changed && iter < 45) {
      changed = false;
      iter++;

      const adj = new Map();
      nodes.forEach((n) => { if (!inactiveNodes.has(n.id)) adj.set(n.id, []); });
      workEdges.forEach((e, idx) => {
        if (adj.has(e.n1)) adj.get(e.n1).push(idx);
        if (adj.has(e.n2)) adj.get(e.n2).push(idx);
      });

      for (const node of nodes) {
        if (inactiveNodes.has(node.id)) continue;
        const inc = adj.get(node.id) || [];
        if (isSupported(node)) continue;

        if (isLoaded(node)) {
          if (inc.length === 0) loadedDetachedNodes.push(node.id);
          continue;
        }

        if (inc.length === 0) {
          inactiveNodes.add(node.id);
          changed = true;
          break;
        }

        if (inc.length === 1) {
          const edgeIdx = inc[0];
          workEdges[edgeIdx].origIds.forEach((oid) => danglingMemberIds.add(oid));
          workEdges.splice(edgeIdx, 1);
          inactiveNodes.add(node.id);
          changed = true;
          break;
        }

        if (inc.length === 2) {
          const e1 = workEdges[inc[0]];
          const e2 = workEdges[inc[1]];
          const o1 = e1.n1 === node.id ? e1.n2 : e1.n1;
          const o2 = e2.n1 === node.id ? e2.n2 : e2.n1;
          if (o1 !== o2) {
            const p0 = node;
            const p1 = nodeMap.get(o1);
            const p2 = nodeMap.get(o2);
            const v1x = p1.x - p0.x, v1y = p1.y - p0.y;
            const v2x = p2.x - p0.x, v2y = p2.y - p0.y;
            const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
            const cross = Math.abs(v1x * v2y - v1y * v2x) / (l1 * l2);
            const dot = (v1x * v2x + v1y * v2y) / (l1 * l2);
            if (cross < COLLINEAR_TOL && dot < -0.99) {
              const merged = {
                id: `${e1.id}+${e2.id}`,
                n1: o1,
                n2: o2,
                length: e1.length + e2.length,
                origIds: [...e1.origIds, ...e2.origIds],
                tMax: Math.min(e1.tMax, e2.tMax),
                buckleK: Math.min(e1.buckleK, e2.buckleK),
                ea: Math.min(e1.ea, e2.ea),
                tensionOnly: e1.tensionOnly || e2.tensionOnly,
                material: e1.material
              };
              workEdges.splice(Math.max(inc[0], inc[1]), 1);
              workEdges.splice(Math.min(inc[0], inc[1]), 1);
              workEdges.push(merged);
              inactiveNodes.add(node.id);
              changed = true;
              break;
            }
          }
        }
      }
    }

    const memberResults = {};
    activeOrigMembers.forEach((m) => {
      const a = nodeMap.get(m.n1);
      const b = nodeMap.get(m.n2);
      const mat = getMaterial(m.material);
      const isSlack = slackCableIds.has(m.id);
      memberResults[m.id] = {
        id: m.id,
        material: mat.id,
        force: 0,
        absForce: 0,
        type: 'zero',
        isZeroForce: true,
        slack: isSlack,
        dangling: danglingMemberIds.has(m.id),
        effectiveLength: dist(a, b),
        capacity: m.tMax || mat.tMax,
        ratio: 0,
        failed: false,
        failReason: null
      };
    });

    if (loadedDetachedNodes.length > 0) {
      return {
        stable: false,
        safe: false,
        failureMode: 'MECHANISM',
        failureSummary: '承重節點失去所有有效桿件支撐，直接墜落！',
        failedMembers: [],
        unstableNodes: loadedDetachedNodes,
        memberResults,
        displacements: {},
        reactions: {},
        maxRatio: 9.99,
        zeroForceIds: [],
        newlyCompressedCables: []
      };
    }

    const activeNodes = nodes.filter((n) => !inactiveNodes.has(n.id));
    const nodeIndex = new Map();
    activeNodes.forEach((n, idx) => nodeIndex.set(n.id, idx));

    const nDof = activeNodes.length * 2;
    const K = Array.from({ length: nDof }, () => new Float64Array(nDof));
    const F = new Float64Array(nDof);
    activeNodes.forEach((n, idx) => {
      F[idx * 2] = n.fx || 0;
      F[idx * 2 + 1] = n.fy || 0;
    });

    let maxDiag = 0;
    for (const e of workEdges) {
      const i = nodeIndex.get(e.n1);
      const j = nodeIndex.get(e.n2);
      if (i === undefined || j === undefined || e.length < 1e-6) continue;
      const p1 = nodeMap.get(e.n1);
      const p2 = nodeMap.get(e.n2);
      const c = (p2.x - p1.x) / e.length;
      const s = (p2.y - p1.y) / e.length;
      const k = e.ea / e.length;
      const dofs = [i * 2, i * 2 + 1, j * 2, j * 2 + 1];
      const ke = [
        [c * c, c * s, -c * c, -c * s],
        [c * s, s * s, -c * s, -s * s],
        [-c * c, -c * s, c * c, c * s],
        [-c * s, -s * s, c * s, s * s]
      ];
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) K[dofs[r]][dofs[col]] += k * ke[r][col];
      }
    }
    for (let d = 0; d < nDof; d++) if (Math.abs(K[d][d]) > maxDiag) maxDiag = Math.abs(K[d][d]);

    const fixedDof = new Uint8Array(nDof);
    activeNodes.forEach((n, idx) => {
      if (n.support === 'pin') { fixedDof[idx * 2] = 1; fixedDof[idx * 2 + 1] = 1; }
      else if (n.support === 'roller_x') fixedDof[idx * 2 + 1] = 1;
      else if (n.support === 'roller_y') fixedDof[idx * 2] = 1;
    });

    const freeDofs = [];
    for (let d = 0; d < nDof; d++) if (!fixedDof[d]) freeDofs.push(d);

    const U = new Float64Array(nDof);
    const nf = freeDofs.length;
    let singular = false;
    let singularDof = -1;

    if (nf > 0) {
      const A = Array.from({ length: nf }, (_, r) => {
        const row = new Float64Array(nf + 1);
        const dr = freeDofs[r];
        for (let c = 0; c < nf; c++) row[c] = K[dr][freeDofs[c]];
        row[nf] = F[dr];
        return row;
      });
      const pivotTol = Math.max(1e-5, maxDiag * 1e-7);

      for (let col = 0; col < nf; col++) {
        let pivotRow = col;
        let maxVal = Math.abs(A[col][col]);
        for (let r = col + 1; r < nf; r++) {
          const v = Math.abs(A[r][col]);
          if (v > maxVal) { maxVal = v; pivotRow = r; }
        }
        if (maxVal < pivotTol) { singular = true; singularDof = freeDofs[col]; break; }
        if (pivotRow !== col) { const tmp = A[col]; A[col] = A[pivotRow]; A[pivotRow] = tmp; }
        const piv = A[col][col];
        for (let r = col + 1; r < nf; r++) {
          const factor = A[r][col] / piv;
          if (Math.abs(factor) < 1e-15) continue;
          for (let c = col; c <= nf; c++) A[r][c] -= factor * A[col][c];
        }
      }

      if (!singular) {
        const x = new Float64Array(nf);
        for (let r = nf - 1; r >= 0; r--) {
          let sum = A[r][nf];
          for (let c = r + 1; c < nf; c++) sum -= A[r][c] * x[c];
          x[r] = sum / A[r][r];
          if (!Number.isFinite(x[r])) { singular = true; singularDof = freeDofs[r]; break; }
        }
        if (!singular) for (let i = 0; i < nf; i++) U[freeDofs[i]] = x[i];
      }
    }

    let maxDisp = 0;
    for (let d = 0; d < nDof; d++) if (Math.abs(U[d]) > maxDisp) maxDisp = Math.abs(U[d]);

    if (singular || maxDisp > 0.48) {
      const unstableNode = singularDof >= 0 && activeNodes[Math.floor(singularDof / 2)]
        ? activeNodes[Math.floor(singularDof / 2)].id : null;
      const slackNote = slackCableIds.size > 0 ? '（鋼索受壓鬆弛失效後無法支撐剪力！）' : '';
      return {
        stable: false,
        safe: false,
        failureMode: 'MECHANISM',
        failureSummary: `桁架失去幾何穩定性（退化為可動連桿機構）${slackNote}，結構折疊倒塌！`,
        failedMembers: [],
        unstableNodes: unstableNode ? [unstableNode] : [],
        memberResults,
        displacements: {},
        reactions: {},
        maxRatio: 9.99,
        zeroForceIds: [],
        newlyCompressedCables: []
      };
    }

    const displacements = {};
    const reactions = {};
    activeNodes.forEach((n, idx) => {
      displacements[n.id] = { ux: U[idx * 2], uy: U[idx * 2 + 1] };
      if (n.support) {
        let rx = 0, ry = 0;
        for (let c = 0; c < nDof; c++) {
          rx += K[idx * 2][c] * U[c];
          ry += K[idx * 2 + 1][c] * U[c];
        }
        rx -= F[idx * 2];
        ry -= F[idx * 2 + 1];
        reactions[n.id] = {
          rx: Math.abs(rx) < 0.05 ? 0 : Math.round(rx * 10) / 10,
          ry: Math.abs(ry) < 0.05 ? 0 : Math.round(ry * 10) / 10
        };
      }
    });

    let maxRatio = 0;
    const failedMembers = [];
    const newlyCompressedCables = [];

    for (const e of workEdges) {
      const i = nodeIndex.get(e.n1);
      const j = nodeIndex.get(e.n2);
      const p1 = nodeMap.get(e.n1);
      const p2 = nodeMap.get(e.n2);
      const L = e.length;
      const c = (p2.x - p1.x) / L;
      const s = (p2.y - p1.y) / L;
      const axial = (e.ea / L) * (c * (U[j * 2] - U[i * 2]) + s * (U[j * 2 + 1] - U[i * 2 + 1]));

      // Tension-only cable went into compression -> mark slack for next iteration!
      if (e.tensionOnly && axial < -ZERO_FORCE_EPS) {
        e.origIds.forEach((oid) => newlyCompressedCables.push(oid));
      }

      const absF = Math.abs(axial);
      const isZero = absF < ZERO_FORCE_EPS;
      const cLimit = calcCompressionLimit(e, L);
      const capacity = axial >= 0 ? e.tMax : cLimit;
      const ratio = isZero ? 0 : (capacity > 0 ? absF / capacity : 9.99);
      if (ratio > maxRatio) maxRatio = ratio;

      let failed = false;
      let failReason = null;
      if (!isZero && ratio > 1.0001 && !e.tensionOnly) {
        failed = true;
        failReason = axial > 0 ? 'RUPTURE' : 'BUCKLING';
      } else if (e.tensionOnly && axial > e.tMax * 1.0001) {
        failed = true;
        failReason = 'RUPTURE';
      }

      e.origIds.forEach((oid) => {
        const res = {
          id: oid,
          material: e.material,
          force: isZero ? 0 : Math.round(axial * 10) / 10,
          absForce: isZero ? 0 : Math.round(absF * 10) / 10,
          type: isZero ? 'zero' : (axial > 0 ? 'tension' : 'compression'),
          isZeroForce: isZero,
          slack: false,
          dangling: false,
          effectiveLength: Math.round(L * 100) / 100,
          condensed: e.origIds.length > 1,
          capacity: Math.round(capacity * 10) / 10,
          ratio: Math.round(ratio * 1000) / 1000,
          failed,
          failReason
        };
        memberResults[oid] = res;
        if (failed) failedMembers.push(res);
      });
    }

    const zeroForceIds = Object.values(memberResults)
      .filter((r) => r.isZeroForce)
      .map((r) => r.id);

    const safe = failedMembers.length === 0;
    let failureMode = null;
    let failureSummary = '結構安全穩固！';

    if (!safe) {
      failedMembers.sort((a, b) => b.ratio - a.ratio);
      const worst = failedMembers[0];
      failureMode = worst.failReason;
      const matName = getMaterial(worst.material).name;
      if (worst.failReason === 'BUCKLING') {
        failureSummary = worst.condensed
          ? `抽掉側向支撐後，${matName} ${worst.id} 有效長度加倍（${worst.effectiveLength}m），壓力 ${worst.absForce} kN 超過歐拉挫屈上限 ${worst.capacity} kN！`
          : `${matName} ${worst.id} 承受過大壓力（${worst.absForce} kN > 挫屈上限 ${worst.capacity} kN），發生歐拉挫屈彎折！`;
      } else {
        failureSummary = `${matName} ${worst.id} 承受過大拉力（${worst.absForce} kN > 上限 ${worst.capacity} kN），應力超載直接拉斷！`;
      }
    }

    return {
      stable: true,
      safe,
      failureMode,
      failureSummary,
      failedMembers,
      unstableNodes: [],
      memberResults,
      displacements,
      reactions,
      maxRatio: Math.round(maxRatio * 1000) / 1000,
      zeroForceIds,
      newlyCompressedCables
    };
  }

  /**
   * Public Truss Solver with Tension-Only Cable Iteration and optional Load Overrides.
   */
  function solveTruss(level, removedIds, loadOverrides = null) {
    const removedSet = removedIds instanceof Set ? removedIds : new Set(removedIds || []);
    const nodes = getEffectiveNodes(level, loadOverrides);
    const activeOrigMembers = level.members.filter((m) => !removedSet.has(m.id));

    const slackCables = new Set();
    let result = null;
    for (let pass = 0; pass < 6; pass++) {
      result = solveLinearPass(nodes, activeOrigMembers, slackCables);
      if (!result.stable || !result.newlyCompressedCables || result.newlyCompressedCables.length === 0) {
        break;
      }
      result.newlyCompressedCables.forEach((cid) => slackCables.add(cid));
    }
    return result;
  }

  function evaluatePull(level, removedIds, targetMemberId, loadOverrides = null) {
    const beforeSet = new Set(removedIds || []);
    const before = solveTruss(level, beforeSet, loadOverrides);
    const targetBefore = before.memberResults[targetMemberId] || {
      id: targetMemberId,
      force: 0,
      absForce: 0,
      type: 'zero',
      isZeroForce: true,
      slack: false,
      ratio: 0
    };

    const afterSet = new Set(beforeSet);
    afterSet.add(targetMemberId);
    const after = solveTruss(level, afterSet, loadOverrides);

    const collapsed = !after.stable || !after.safe;

    let remainingSafeMoves = 0;
    if (!collapsed) {
      for (const m of level.members) {
        if (afterSet.has(m.id)) continue;
        const testSet = new Set(afterSet);
        testSet.add(m.id);
        const testRes = solveTruss(level, testSet, loadOverrides);
        if (testRes.stable && testRes.safe) remainingSafeMoves++;
      }
    }

    let category = 'COLLAPSE';
    let points = -80;
    let badge = '💥 結構倒塌！寫悔過書！';

    if (!collapsed) {
      if (targetBefore.slack) {
        category = 'ZERO_FORCE';
        points = 150;
        badge = '🎯 鬆弛鋼索神眼！（受壓鬆弛 0 kN 無痛抽除）';
      } else if (targetBefore.isZeroForce) {
        category = 'ZERO_FORCE';
        points = 150;
        badge = '🎯 零力桿神眼！（0 kN 無痛抽除）';
      } else if (targetBefore.ratio >= 0.35) {
        category = 'HIGH_RISK';
        points = 130;
        badge = `🔥 鋼鐵心臟！硬抽 ${targetBefore.absForce} kN 承重桿仍沒垮！`;
      } else {
        category = 'REDUNDANT';
        points = 100;
        badge = `✅ 成功抽除冗餘桿（原受力 ${targetBefore.absForce} kN）`;
      }
    }

    return {
      memberId: targetMemberId,
      before,
      after,
      targetBefore,
      collapsed,
      category,
      points,
      badge,
      remainingSafeMoves,
      perfectClear: !collapsed && remainingSafeMoves === 0
    };
  }

  function analyzeAllCandidates(level, removedIds, loadOverrides = null) {
    const beforeSet = new Set(removedIds || []);
    const before = solveTruss(level, beforeSet, loadOverrides);
    const candidates = [];

    for (const m of level.members) {
      if (beforeSet.has(m.id)) continue;
      const testSet = new Set(beforeSet);
      testSet.add(m.id);
      const after = solveTruss(level, testSet, loadOverrides);
      const beforeInfo = before.memberResults[m.id];
      candidates.push({
        id: m.id,
        safe: after.stable && after.safe,
        isZeroForce: beforeInfo ? beforeInfo.isZeroForce : false,
        beforeForce: beforeInfo ? beforeInfo.force : 0,
        beforeRatio: beforeInfo ? beforeInfo.ratio : 0,
        afterMaxRatio: after.maxRatio,
        failureMode: after.failureMode
      });
    }
    return { before, candidates };
  }

  function chooseBotMove(level, removedIds, skill = 'normal', loadOverrides = null) {
    const { candidates } = analyzeAllCandidates(level, removedIds, loadOverrides);
    if (!candidates.length) return null;

    const zeroSafe = candidates.filter((c) => c.safe && c.isZeroForce);
    const otherSafe = candidates.filter((c) => c.safe && !c.isZeroForce);
    const fatal = candidates.filter((c) => !c.safe);

    const smartChance = skill === 'smart' ? 0.88 : 0.65;
    const blunderChance = skill === 'smart' ? 0.08 : 0.22;

    if (zeroSafe.length > 0 && Math.random() < smartChance) {
      return zeroSafe[Math.floor(Math.random() * zeroSafe.length)].id;
    }
    if (otherSafe.length > 0 && Math.random() > blunderChance) {
      otherSafe.sort((a, b) => a.afterMaxRatio - b.afterMaxRatio);
      const top = otherSafe.slice(0, Math.max(1, Math.ceil(otherSafe.length / 2)));
      return top[Math.floor(Math.random() * top.length)].id;
    }
    if (zeroSafe.length > 0 && Math.random() > blunderChance) return zeroSafe[0].id;

    const pool = fatal.length > 0 && Math.random() < 0.7 ? fatal : candidates;
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  /**
   * Build Free-Body Diagram (FBD) data for a single node (used by FBD Interactive Practice Mode!).
   */
  function getNodeFBD(level, nodeId, removedIds = [], loadOverrides = null) {
    const nodes = getEffectiveNodes(level, loadOverrides);
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return null;

    const solve = solveTruss(level, removedIds, loadOverrides);
    const removedSet = new Set(removedIds || []);
    const reaction = (solve.reactions && solve.reactions[nodeId]) || { rx: 0, ry: 0 };

    const attached = [];
    for (const m of level.members) {
      if (removedSet.has(m.id)) continue;
      if (m.n1 !== nodeId && m.n2 !== nodeId) continue;
      const otherId = m.n1 === nodeId ? m.n2 : m.n1;
      const other = nodes.find((n) => n.id === otherId);
      if (!other) continue;
      const dx = other.x - node.x;
      const dy = other.y - node.y;
      const len = Math.hypot(dx, dy) || 1;
      const cos = dx / len;
      const sin = dy / len;
      const deg = Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360);
      const info = (solve.memberResults && solve.memberResults[m.id]) || { force: 0, type: 'zero', isZeroForce: true };
      attached.push({
        memberId: m.id,
        otherId,
        material: m.material || 'steel',
        cos,
        sin,
        deg,
        force: info.force,
        absForce: info.absForce,
        type: info.type,
        isZeroForce: info.isZeroForce,
        slack: Boolean(info.slack)
      });
    }

    return {
      node,
      fx: node.fx || 0,
      fy: node.fy || 0,
      reaction,
      attached,
      solve
    };
  }

  global.TrussSolver = {
    ZERO_FORCE_EPS,
    MATERIALS,
    getMaterial,
    getEffectiveNodes,
    solveTruss,
    evaluatePull,
    analyzeAllCandidates,
    chooseBotMove,
    getNodeFBD
  };
})(typeof window !== 'undefined' ? window : globalThis);
