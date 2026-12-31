/* Dossiers au clair, licence EUPL 1.2. https://github.com/SandrineAnne/moins-chercher-mieux-servir/tree/main/dossiers-au-clair
   Contient fflate, (c) 2023 Arjun Barrett, licence MIT : le texte est dans LICENCES-TIERS.md, et tient en une phrase.
   Permission is granted, free of charge, to deal in fflate without restriction, provided this copyright notice is kept ; provided "as is", without warranty of any kind. */
(() => {
  var u8 = Uint8Array,
    u16 = Uint16Array,
    i32 = Int32Array,
    fleb = new u8([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, 0, 0, 0]),
    fdeb = new u8([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 0, 0]),
    clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]),
    freb = function (eb, start) {
      for (var b = new u16(31), i2 = 0; i2 < 31; ++i2) b[i2] = start += 1 << eb[i2 - 1];
      for (var r = new i32(b[30]), i2 = 1; i2 < 30; ++i2) for (var j = b[i2]; j < b[i2 + 1]; ++j) r[j] = ((j - b[i2]) << 5) | i2;
      return { b, r };
    },
    _a = freb(fleb, 2),
    fl = _a.b,
    revfl = _a.r;
  ((fl[28] = 258), (revfl[258] = 28));
  var _b = freb(fdeb, 0),
    fd = _b.b,
    revfd = _b.r,
    rev = new u16(32768);
  for (i = 0; i < 32768; ++i)
    ((x = ((i & 43690) >> 1) | ((i & 21845) << 1)),
      (x = ((x & 52428) >> 2) | ((x & 13107) << 2)),
      (x = ((x & 61680) >> 4) | ((x & 3855) << 4)),
      (rev[i] = (((x & 65280) >> 8) | ((x & 255) << 8)) >> 1));
  var x,
    i,
    hMap = function (cd, mb, r) {
      for (var s = cd.length, i2 = 0, l = new u16(mb); i2 < s; ++i2) cd[i2] && ++l[cd[i2] - 1];
      var le = new u16(mb);
      for (i2 = 1; i2 < mb; ++i2) le[i2] = (le[i2 - 1] + l[i2 - 1]) << 1;
      var co;
      if (r) {
        co = new u16(1 << mb);
        var rvb = 15 - mb;
        for (i2 = 0; i2 < s; ++i2)
          if (cd[i2])
            for (var sv = (i2 << 4) | cd[i2], r_1 = mb - cd[i2], v = le[cd[i2] - 1]++ << r_1, m = v | ((1 << r_1) - 1); v <= m; ++v) co[rev[v] >> rvb] = sv;
      } else for (co = new u16(s), i2 = 0; i2 < s; ++i2) cd[i2] && (co[i2] = rev[le[cd[i2] - 1]++] >> (15 - cd[i2]));
      return co;
    },
    flt = new u8(288);
  for (i = 0; i < 144; ++i) flt[i] = 8;
  var i;
  for (i = 144; i < 256; ++i) flt[i] = 9;
  var i;
  for (i = 256; i < 280; ++i) flt[i] = 7;
  var i;
  for (i = 280; i < 288; ++i) flt[i] = 8;
  var i,
    fdt = new u8(32);
  for (i = 0; i < 32; ++i) fdt[i] = 5;
  var i,
    flm = hMap(flt, 9, 0),
    flrm = hMap(flt, 9, 1),
    fdm = hMap(fdt, 5, 0),
    fdrm = hMap(fdt, 5, 1),
    max = function (a) {
      for (var m = a[0], i2 = 1; i2 < a.length; ++i2) a[i2] > m && (m = a[i2]);
      return m;
    },
    bits = function (d, p, m) {
      var o = (p / 8) | 0;
      return ((d[o] | (d[o + 1] << 8)) >> (p & 7)) & m;
    },
    bits16 = function (d, p) {
      var o = (p / 8) | 0;
      return (d[o] | (d[o + 1] << 8) | (d[o + 2] << 16)) >> (p & 7);
    },
    shft = function (p) {
      return ((p + 7) / 8) | 0;
    },
    slc = function (v, s, e) {
      return ((s == null || s < 0) && (s = 0), (e == null || e > v.length) && (e = v.length), new u8(v.subarray(s, e)));
    };
  var ec = [
      "unexpected EOF",
      "invalid block type",
      "invalid length/literal",
      "invalid distance",
      "stream finished",
      "no stream handler",
      ,
      "no callback",
      "invalid UTF-8 data",
      "invalid extra field",
      "date not in range 1980-2099",
      "filename too long",
      "stream finishing",
      "invalid zip data",
      "comment too long",
    ],
    err = function (ind, msg, nt) {
      var e = new Error(msg || ec[ind]);
      if (((e.code = ind), Error.captureStackTrace && Error.captureStackTrace(e, err), !nt)) throw e;
      return e;
    },
    inflt = function (dat, st, buf, dict) {
      var sl = dat.length,
        dl = dict ? dict.length : 0,
        tbts = sl * 8,
        noBuf = !buf,
        fst = st.i,
        resize = noBuf || fst != 2,
        final = st.f || 0,
        pos = st.p || 0,
        bt = st.b || 0,
        lm = st.l,
        dm = st.d,
        lbt = st.m,
        dbt = st.n;
      if (!sl || (final && !lm)) return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
      noBuf && (buf = new u8(sl * 3));
      var cbuf = function (l2) {
        var bl = buf.length;
        if (l2 > bl) {
          var nbuf = new u8(Math.max(bl * 2, l2));
          (nbuf.set(buf), (buf = nbuf));
        }
      };
      do {
        if (!lm) {
          final = bits(dat, pos, 1);
          var type = bits(dat, pos + 1, 3);
          if (((pos += 3), type))
            if (type == 1) ((lm = flrm), (dm = fdrm), (lbt = 9), (dbt = 5));
            else if (type == 2) {
              var hLit = bits(dat, pos, 31) + 257,
                hcLen = bits(dat, pos + 10, 15) + 4,
                tl = hLit + bits(dat, pos + 5, 31) + 1;
              pos += 14;
              for (var ldt = new u8(tl), clt = new u8(19), i2 = 0; i2 < hcLen; ++i2) clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
              pos += hcLen * 3;
              for (var clb = max(clt), clbmsk = (1 << clb) - 1, clm = hMap(clt, clb, 1), i2 = 0; i2 < tl;) {
                var r = clm[bits(dat, pos, clbmsk)];
                pos += r & 15;
                var s = r >> 4;
                if (s < 16) ldt[i2++] = s;
                else {
                  var c = 0,
                    n = 0;
                  for (
                    s == 16
                      ? ((n = 3 + bits(dat, pos, 3)), (pos += 2), (c = ldt[i2 - 1]))
                      : s == 17
                        ? ((n = 3 + bits(dat, pos, 7)), (pos += 3))
                        : s == 18 && ((n = 11 + bits(dat, pos, 127)), (pos += 7));
                    n--;
                  )
                    ldt[i2++] = c;
                }
              }
              var lt = ldt.subarray(0, hLit),
                dt = ldt.subarray(hLit);
              ((lbt = max(lt)), (dbt = max(dt)), (lm = hMap(lt, lbt, 1)), (dm = hMap(dt, dbt, 1)));
            } else err(1);
          else {
            var s = shft(pos) + 4,
              l = dat[s - 4] | (dat[s - 3] << 8),
              t = s + l;
            if (t > sl) {
              fst && err(0);
              break;
            }
            (resize && cbuf(bt + l), buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt), (st.b = bt += l), (st.p = pos = t * 8), (st.f = final));
            continue;
          }
          if (pos > tbts) {
            fst && err(0);
            break;
          }
        }
        resize && cbuf(bt + 131072);
        for (var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1, lpos = pos; ; lpos = pos) {
          var c = lm[bits16(dat, pos) & lms],
            sym = c >> 4;
          if (((pos += c & 15), pos > tbts)) {
            fst && err(0);
            break;
          }
          if ((c || err(2), sym < 256)) buf[bt++] = sym;
          else if (sym == 256) {
            ((lpos = pos), (lm = null));
            break;
          } else {
            var add = sym - 254;
            if (sym > 264) {
              var i2 = sym - 257,
                b = fleb[i2];
              ((add = bits(dat, pos, (1 << b) - 1) + fl[i2]), (pos += b));
            }
            var d = dm[bits16(dat, pos) & dms],
              dsym = d >> 4;
            (d || err(3), (pos += d & 15));
            var dt = fd[dsym];
            if (dsym > 3) {
              var b = fdeb[dsym];
              ((dt += bits16(dat, pos) & ((1 << b) - 1)), (pos += b));
            }
            if (pos > tbts) {
              fst && err(0);
              break;
            }
            resize && cbuf(bt + 131072);
            var end = bt + add;
            if (bt < dt) {
              var shift = dl - dt,
                dend = Math.min(dt, end);
              for (shift + bt < 0 && err(3); bt < dend; ++bt) buf[bt] = dict[shift + bt];
            }
            for (; bt < end; ++bt) buf[bt] = buf[bt - dt];
          }
        }
        ((st.l = lm), (st.p = lpos), (st.b = bt), (st.f = final), lm && ((final = 1), (st.m = lbt), (st.d = dm), (st.n = dbt)));
      } while (!final && (resize || bt < buf.length));
      return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
    },
    wbits = function (d, p, v) {
      v <<= p & 7;
      var o = (p / 8) | 0;
      ((d[o] |= v), (d[o + 1] |= v >> 8));
    },
    wbits16 = function (d, p, v) {
      v <<= p & 7;
      var o = (p / 8) | 0;
      ((d[o] |= v), (d[o + 1] |= v >> 8), (d[o + 2] |= v >> 16));
    },
    hTree = function (d, mb) {
      for (var t = [], i2 = 0; i2 < d.length; ++i2) d[i2] && t.push({ s: i2, f: d[i2] });
      var s = t.length,
        t2 = t.slice();
      if (s <= 1) {
        var c = s && t[0].s,
          v = new u8(c + 1);
        return ((v[c] = 1), { t: v, l: 1 });
      }
      (t.sort(function (a, b) {
        return a.f - b.f;
      }),
        t.push({ s: -1, f: 25001 }));
      var l = t[0],
        r = t[1],
        i0 = 0,
        i1 = 1,
        i22 = 2;
      for (t[0] = { s: -1, f: l.f + r.f, l, r }; i1 != s - 1;)
        ((l = t[t[i0].f < t[i22].f ? i0++ : i22++]), (r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++]), (t[i1++] = { s: -1, f: l.f + r.f, l, r }));
      for (var maxSym = t2[0].s, i2 = 1; i2 < s; ++i2) t2[i2].s > maxSym && (maxSym = t2[i2].s);
      var tr = new u16(maxSym + 1),
        mbt = ln(t[i1 - 1], tr, 0);
      if (mbt > mb) {
        var i2 = 0,
          dt = 0,
          lft = mbt - mb,
          cst = 1 << lft;
        for (
          t2.sort(function (a, b) {
            return tr[b.s] - tr[a.s] || a.f - b.f;
          });
          i2 < s;
          ++i2
        ) {
          var i2_1 = t2[i2].s;
          if (tr[i2_1] > mb) ((dt += cst - (1 << (mbt - tr[i2_1]))), (tr[i2_1] = mb));
          else break;
        }
        for (dt >>= lft; dt > 0;) {
          var i2_2 = t2[i2].s;
          tr[i2_2] < mb ? (dt -= 1 << (mb - tr[i2_2]++ - 1)) : ++i2;
        }
        for (; i2 >= 0 && dt; --i2) {
          var i2_3 = t2[i2].s;
          tr[i2_3] == mb && (--tr[i2_3], ++dt);
        }
        mbt = mb;
      }
      return { t: new u8(tr), l: mbt };
    },
    ln = function (n, l, d) {
      return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : (l[n.s] = d);
    },
    lc = function (c) {
      for (var s = c.length; s && !c[--s];);
      for (
        var cl = new u16(++s),
          cli = 0,
          cln = c[0],
          cls = 1,
          w = function (v) {
            cl[cli++] = v;
          },
          i2 = 1;
        i2 <= s;
        ++i2
      )
        if (c[i2] == cln && i2 != s) ++cls;
        else {
          if (!cln && cls > 2) {
            for (; cls > 138; cls -= 138) w(32754);
            cls > 2 && (w(cls > 10 ? ((cls - 11) << 5) | 28690 : ((cls - 3) << 5) | 12305), (cls = 0));
          } else if (cls > 3) {
            for (w(cln), --cls; cls > 6; cls -= 6) w(8304);
            cls > 2 && (w(((cls - 3) << 5) | 8208), (cls = 0));
          }
          for (; cls--;) w(cln);
          ((cls = 1), (cln = c[i2]));
        }
      return { c: cl.subarray(0, cli), n: s };
    },
    clen = function (cf, cl) {
      for (var l = 0, i2 = 0; i2 < cl.length; ++i2) l += cf[i2] * cl[i2];
      return l;
    },
    wfblk = function (out, pos, dat) {
      var s = dat.length,
        o = shft(pos + 2);
      ((out[o] = s), (out[o + 1] = s >> 8), (out[o + 2] = out[o] ^ 255), (out[o + 3] = out[o + 1] ^ 255));
      for (var i2 = 0; i2 < s; ++i2) out[o + i2 + 4] = dat[i2];
      return (o + 4 + s) * 8;
    },
    wblk = function (dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
      (wbits(out, p++, final), ++lf[256]);
      for (
        var _a2 = hTree(lf, 15),
          dlt = _a2.t,
          mlb = _a2.l,
          _b2 = hTree(df, 15),
          ddt = _b2.t,
          mdb = _b2.l,
          _c = lc(dlt),
          lclt = _c.c,
          nlc = _c.n,
          _d = lc(ddt),
          lcdt = _d.c,
          ndc = _d.n,
          lcfreq = new u16(19),
          i2 = 0;
        i2 < lclt.length;
        ++i2
      )
        ++lcfreq[lclt[i2] & 31];
      for (var i2 = 0; i2 < lcdt.length; ++i2) ++lcfreq[lcdt[i2] & 31];
      for (var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l, nlcc = 19; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc);
      var flen = (bl + 5) << 3,
        ftlen = clen(lf, flt) + clen(df, fdt) + eb,
        dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
      if (bs >= 0 && flen <= ftlen && flen <= dtlen) return wfblk(out, p, dat.subarray(bs, bs + bl));
      var lm, ll, dm, dl;
      if ((wbits(out, p, 1 + (dtlen < ftlen)), (p += 2), dtlen < ftlen)) {
        ((lm = hMap(dlt, mlb, 0)), (ll = dlt), (dm = hMap(ddt, mdb, 0)), (dl = ddt));
        var llm = hMap(lct, mlcb, 0);
        (wbits(out, p, nlc - 257), wbits(out, p + 5, ndc - 1), wbits(out, p + 10, nlcc - 4), (p += 14));
        for (var i2 = 0; i2 < nlcc; ++i2) wbits(out, p + 3 * i2, lct[clim[i2]]);
        p += 3 * nlcc;
        for (var lcts = [lclt, lcdt], it = 0; it < 2; ++it)
          for (var clct = lcts[it], i2 = 0; i2 < clct.length; ++i2) {
            var len = clct[i2] & 31;
            (wbits(out, p, llm[len]), (p += lct[len]), len > 15 && (wbits(out, p, (clct[i2] >> 5) & 127), (p += clct[i2] >> 12)));
          }
      } else ((lm = flm), (ll = flt), (dm = fdm), (dl = fdt));
      for (var i2 = 0; i2 < li; ++i2) {
        var sym = syms[i2];
        if (sym > 255) {
          var len = (sym >> 18) & 31;
          (wbits16(out, p, lm[len + 257]), (p += ll[len + 257]), len > 7 && (wbits(out, p, (sym >> 23) & 31), (p += fleb[len])));
          var dst = sym & 31;
          (wbits16(out, p, dm[dst]), (p += dl[dst]), dst > 3 && (wbits16(out, p, (sym >> 5) & 8191), (p += fdeb[dst])));
        } else (wbits16(out, p, lm[sym]), (p += ll[sym]));
      }
      return (wbits16(out, p, lm[256]), p + ll[256]);
    },
    deo = new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]),
    et = new u8(0),
    dflt = function (dat, lvl, plvl, pre, post, st) {
      var s = st.z == null ? dat.length : st.z,
        o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post),
        w = o.subarray(pre, o.length - post),
        lst = st.l,
        pos = (st.r || 0) & 7,
        wi = st.w || 0;
      if (lvl) {
        pos && (w[0] = st.r >> 3);
        for (
          var opt = deo[lvl - 1],
            n = opt >> 13,
            c = opt & 8191,
            msk_1 = (1 << plvl) - 1,
            prev = st.p || new u16(32768),
            head = st.h || new u16(msk_1 + 1),
            bs1_1 = Math.ceil(plvl / 3),
            bs2_1 = 2 * bs1_1,
            hsh = function (i3) {
              return (dat[i3] ^ (dat[i3 + 1] << bs1_1) ^ (dat[i3 + 2] << bs2_1)) & msk_1;
            },
            syms = new i32(25e3),
            lf = new u16(288),
            df = new u16(32),
            lc_1 = 0,
            eb = 0,
            i2 = st.i || 0,
            li = 0,
            bs = wi;
          i2 + 2 < s;
          ++i2
        ) {
          var hv = hsh(i2),
            imod = i2 & 32767,
            pimod = head[hv];
          if (((prev[imod] = pimod), (head[hv] = imod), wi <= i2)) {
            var rem = s - i2;
            if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
              ((pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos)), (li = lc_1 = eb = 0), (bs = i2));
              for (var j = 0; j < 286; ++j) lf[j] = 0;
              for (var j = 0; j < 30; ++j) df[j] = 0;
            }
            var l = 2,
              d = 0,
              ch_1 = c,
              dif = (imod - pimod) & 32767;
            if (rem > 2 && hv == hsh(i2 - dif))
              for (var maxn = Math.min(n, rem) - 1, maxd = Math.min(32767, i2), ml = Math.min(258, rem); dif <= maxd && --ch_1 && imod != pimod;) {
                if (dat[i2 + l] == dat[i2 + l - dif]) {
                  for (var nl = 0; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl);
                  if (nl > l) {
                    if (((l = nl), (d = dif), nl > maxn)) break;
                    for (var mmd = Math.min(dif, nl - 2), md = 0, j = 0; j < mmd; ++j) {
                      var ti = (i2 - dif + j) & 32767,
                        pti = prev[ti],
                        cd = (ti - pti) & 32767;
                      cd > md && ((md = cd), (pimod = ti));
                    }
                  }
                }
                ((imod = pimod), (pimod = prev[imod]), (dif += (imod - pimod) & 32767));
              }
            if (d) {
              syms[li++] = 268435456 | (revfl[l] << 18) | revfd[d];
              var lin = revfl[l] & 31,
                din = revfd[d] & 31;
              ((eb += fleb[lin] + fdeb[din]), ++lf[257 + lin], ++df[din], (wi = i2 + l), ++lc_1);
            } else ((syms[li++] = dat[i2]), ++lf[dat[i2]]);
          }
        }
        for (i2 = Math.max(i2, wi); i2 < s; ++i2) ((syms[li++] = dat[i2]), ++lf[dat[i2]]);
        ((pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos)),
          lst || ((st.r = (pos & 7) | (w[(pos / 8) | 0] << 3)), (pos -= 7), (st.h = head), (st.p = prev), (st.i = i2)));
      } else {
        for (var z = Math.max(s, wi + lst), i2 = wi; i2 < z; i2 += 65535) {
          var e = i2 + 65535;
          (e >= s && ((w[(pos / 8) | 0] = lst), (e = s)), (pos = wfblk(w, pos + 1, dat.subarray(i2, e))));
        }
        st.i = s;
      }
      return slc(o, 0, pre + shft(pos) + post);
    },
    crct = (function () {
      for (var t = new Int32Array(256), i2 = 0; i2 < 256; ++i2) {
        for (var c = i2, k = 9; --k;) c = (c & 1 && -306674912) ^ (c >>> 1);
        t[i2] = c;
      }
      return t;
    })(),
    crc = function () {
      var c = -1;
      return {
        p: function (d) {
          for (var cr = c, i2 = 0; i2 < d.length; ++i2) cr = crct[(cr & 255) ^ d[i2]] ^ (cr >>> 8);
          c = cr;
        },
        d: function () {
          return ~c;
        },
      };
    };
  var dopt = function (dat, opt, pre, post, st) {
      if (!st && ((st = { l: 1 }), opt.dictionary)) {
        var dict = opt.dictionary.subarray(-32768),
          newDat = new u8(dict.length + dat.length);
        (newDat.set(dict), newDat.set(dat, dict.length), (dat = newDat), (st.w = dict.length));
      }
      return dflt(
        dat,
        opt.level == null ? 6 : opt.level,
        opt.mem == null ? (st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20) : 12 + opt.mem,
        pre,
        post,
        st,
      );
    },
    mrg = function (a, b) {
      var o = {};
      for (var k in a) o[k] = a[k];
      for (var k in b) o[k] = b[k];
      return o;
    };
  var b2 = function (d, b) {
      return d[b] | (d[b + 1] << 8);
    },
    b4 = function (d, b) {
      return (d[b] | (d[b + 1] << 8) | (d[b + 2] << 16) | (d[b + 3] << 24)) >>> 0;
    },
    b8 = function (d, b) {
      return b4(d, b) + b4(d, b + 4) * 4294967296;
    },
    wbytes = function (d, b, v) {
      for (; v; ++b) ((d[b] = v), (v >>>= 8));
    },
    wbytes8 = function (d, b, v) {
      for (; v; ++b) ((v -= d[b] = v % 256), (v /= 256));
    };
  var gzs = function (d) {
      (d[0] != 31 || d[1] != 139 || d[2] != 8) && err(6, "invalid gzip data");
      var flg = d[3],
        st = 10;
      flg & 4 && (st += (d[10] | (d[11] << 8)) + 2);
      for (var zs = ((flg >> 3) & 1) + ((flg >> 4) & 1); zs > 0; zs -= !d[st++]);
      return st + (flg & 2);
    },
    gzl = function (d) {
      var l = d.length;
      return (d[l - 4] | (d[l - 3] << 8) | (d[l - 2] << 16) | (d[l - 1] << 24)) >>> 0;
    };
  var zls = function (d, dict) {
    return (
      ((d[0] & 15) != 8 || d[0] >> 4 > 7 || ((d[0] << 8) | d[1]) % 31) && err(6, "invalid zlib data"),
      ((d[1] >> 5) & 1) == +!dict && err(6, "invalid zlib data: " + (d[1] & 32 ? "need" : "unexpected") + " dictionary"),
      ((d[1] >> 3) & 4) + 2
    );
  };
  function deflateSync(data, opts) {
    return dopt(data, opts || {}, 0, 0);
  }
  function inflateSync(data, opts) {
    return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
  }
  function gunzipSync(data, opts) {
    var st = gzs(data),
      sc = data.length - st - 8,
      su = gzl(data);
    return (
      (sc < 0 || su > sc * 1032) && err(6, "invalid gzip data"),
      inflt(data.subarray(st, -8), { i: 2 }, (opts && opts.out) || new u8(su), opts && opts.dictionary)
    );
  }
  function unzlibSync(data, opts) {
    return inflt(data.subarray(zls(data, opts && opts.dictionary), -4), { i: 2 }, opts && opts.out, opts && opts.dictionary);
  }
  var fltn = function (d, p, t, o) {
      for (var k in d) {
        var val = d[k],
          n = p + k,
          op = o;
        (Array.isArray(val) && ((op = mrg(o, val[1])), (val = val[0])),
          ArrayBuffer.isView(val) ? (t[n] = [val, op]) : ((t[(n += "/")] = [new u8(0), op]), fltn(val, n, t, o)));
      }
    },
    te = typeof TextEncoder < "u" && new TextEncoder(),
    td = typeof TextDecoder < "u" && new TextDecoder(),
    tds = 0;
  try {
    (td.decode(et, { stream: !0 }), (tds = 1));
  } catch {}
  var dutf8 = function (d) {
    for (var r = "", i2 = 0; ;) {
      var c = d[i2++],
        eb = (c > 127) + (c > 223) + (c > 239);
      if (i2 + eb > d.length) return { s: r, r: slc(d, i2 - 1) };
      eb
        ? eb == 3
          ? ((c = (((c & 15) << 18) | ((d[i2++] & 63) << 12) | ((d[i2++] & 63) << 6) | (d[i2++] & 63)) - 65536),
            (r += String.fromCharCode(55296 | (c >> 10), 56320 | (c & 1023))))
          : eb & 1
            ? (r += String.fromCharCode(((c & 31) << 6) | (d[i2++] & 63)))
            : (r += String.fromCharCode(((c & 15) << 12) | ((d[i2++] & 63) << 6) | (d[i2++] & 63)))
        : (r += String.fromCharCode(c));
    }
  };
  function strToU8(str, latin1) {
    if (latin1) {
      for (var ar_1 = new u8(str.length), i2 = 0; i2 < str.length; ++i2) ar_1[i2] = str.charCodeAt(i2);
      return ar_1;
    }
    if (te) return te.encode(str);
    for (
      var l = str.length,
        ar = new u8(str.length + (str.length >> 1)),
        ai = 0,
        w = function (v) {
          ar[ai++] = v;
        },
        i2 = 0;
      i2 < l;
      ++i2
    ) {
      if (ai + 5 > ar.length) {
        var n = new u8(ai + 8 + ((l - i2) << 1));
        (n.set(ar), (ar = n));
      }
      var c = str.charCodeAt(i2);
      c < 128 || latin1
        ? w(c)
        : c < 2048
          ? (w(192 | (c >> 6)), w(128 | (c & 63)))
          : c > 55295 && c < 57344
            ? ((c = (65536 + ((c & 1023) << 10)) | (str.charCodeAt(++i2) & 1023)),
              w(240 | (c >> 18)),
              w(128 | ((c >> 12) & 63)),
              w(128 | ((c >> 6) & 63)),
              w(128 | (c & 63)))
            : (w(224 | (c >> 12)), w(128 | ((c >> 6) & 63)), w(128 | (c & 63)));
    }
    return slc(ar, 0, ai);
  }
  function strFromU8(dat, latin1) {
    if (latin1) {
      for (var r = "", i2 = 0; i2 < dat.length; i2 += 16384) r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
      return r;
    } else {
      if (td) return td.decode(dat);
      var _a2 = dutf8(dat),
        s = _a2.s,
        r = _a2.r;
      return (r.length && err(8), s);
    }
  }
  var slzh = function (d, b) {
      return b + 30 + b2(d, b + 26) + b2(d, b + 28);
    },
    dzs = function (d, u, c) {
      return u ? strFromU8(d) : c ? c(d) : strFromU8(d, !0);
    },
    rzd = function (e) {
      return new Date((e >> 25) + 1980, ((e >> 21) & 15) - 1, (e >> 16) & 31, (e >> 11) & 31, (e >> 5) & 63, (e & 31) << 1);
    },
    zh = function (d, b, c) {
      var fnl = b2(d, b + 28),
        efl = b2(d, b + 30),
        fn = dzs(d.subarray(b + 46, b + 46 + fnl), b2(d, b + 8) & 2048, c),
        es = b + 46 + fnl,
        _a2 = z64hs(d, es, efl, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)),
        sc = _a2[0],
        su = _a2[1],
        off = _a2[2];
      return [b2(d, b + 10), rzd(b4(d, b + 12)), sc, su, fn, es + efl + b2(d, b + 32), b4(d, b + 38), off];
    },
    z64hs = function (d, b, l, sc, su, off) {
      var nsc = sc == 4294967295,
        nsu = su == 4294967295,
        noff = off == 4294967295,
        e = b + l,
        nf = nsc + nsu + noff;
      if (nf) {
        for (; b + 4 < e; b += 4 + b2(d, b + 2))
          if (b2(d, b) == 1) return [nsc ? b8(d, b + 4 + 8 * nsu) : sc, nsu ? b8(d, b + 4) : su, noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off, 1];
      }
      return [sc, su, off, 0];
    },
    exfl = function (ex) {
      var le = 0;
      if (ex)
        for (var k in ex) {
          var l = ex[k].length;
          le += l + 4;
        }
      return (le > 65535 && err(9), le);
    },
    z64es = function (su, sc, lh) {
      return Math.max(su, sc, lh) > 4294967295 ? (lh < 0 ? 20 : 28) : 0;
    },
    wzh = function (d, b, f, fn, u, c, ce, co) {
      var fl2 = fn.length,
        col = co && co.length,
        ex = f.extra,
        su = f.size;
      (ex && ex[1] && err(9),
        wbytes(d, b, ce >= 0 ? 33639248 : 67324752),
        (b += 4),
        ce >= 0 && ((d[b++] = 20), (d[b++] = f.os)),
        (d[b] = 20),
        (b += 2),
        (d[b++] = (f.flag << 1) | (c < 0 && 8)),
        (d[b++] = u && 8),
        (d[b++] = f.compression),
        (d[b++] = f.compression >> 8));
      var dt = new Date(f.mtime == null ? Date.now() : f.mtime),
        y = dt.getFullYear() - 1980;
      if (
        ((y < 0 || y > 119) && err(10),
        wbytes(d, b, (y << 25) | ((dt.getMonth() + 1) << 21) | (dt.getDate() << 16) | (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1)),
        (b += 4),
        c >= 0)
      ) {
        var z64s = z64es(su, c, ce);
        if (z64s) {
          var z64e = new u8(z64s - 4);
          ((ex = mrg(ex || {}, { 1: z64e })),
            wbytes8(z64e, 0, su),
            wbytes8(z64e, 8, c),
            ce >= 0 && (wbytes8(z64e, 16, ce), (ce = 4294967295)),
            (su = c = 4294967295));
        }
        (wbytes(d, b, f.crc), wbytes(d, b + 4, c), wbytes(d, b + 8, su));
      }
      (wbytes(d, b + 12, fl2),
        wbytes(d, b + 14, exfl(ex)),
        (b += 16),
        ce >= 0 && (wbytes(d, b, col), wbytes(d, b + 6, f.attrs), wbytes(d, b + 10, ce), (b += 14)),
        d.set(fn, b),
        (b += fl2));
      for (var k in ex) {
        var exf = ex[k],
          l = exf.length;
        (wbytes(d, b, +k), wbytes(d, b + 2, l), d.set(exf, b + 4), (b += 4 + l));
      }
      return (col && (d.set(co, b), (b += col)), b);
    },
    zfl = function (c, e) {
      return c > 65535 || e > 4294967295 ? 98 : 22;
    },
    wzf = function (o, b, p, c, d, e) {
      ((c > 65535 || e > 4294967295) &&
        (wbytes(o, b, 101075792),
        (o[b + 4] = 44),
        (o[b + 12] = o[b + 14] = 45),
        wbytes8(o, b + 24, c),
        wbytes8(o, b + 32, c),
        wbytes8(o, b + 40, d),
        wbytes8(o, b + 48, e),
        wbytes(o, b + 56, 117853008),
        wbytes8(o, b + 64, b + p),
        (o[b + 72] = 1),
        (c = 65535),
        (d = e = 4294967295),
        (b += 76)),
        wbytes(o, b, 101010256),
        wbytes(o, b + 8, c),
        wbytes(o, b + 10, c),
        wbytes(o, b + 12, d),
        wbytes(o, b + 16, e));
    };
  function zipSync(data, opts) {
    opts || (opts = {});
    var r = Object.create(null),
      files = [];
    fltn(data, "", r, opts);
    var o = 0,
      tot = 0;
    for (var fn in r) {
      var _a2 = r[fn],
        file = _a2[0],
        p = _a2[1],
        compression = p.level == 0 ? 0 : 8,
        f = strToU8(fn),
        s = f.length,
        com = p.comment,
        m = com && strToU8(com),
        ms = m ? m.length : 0,
        exl = exfl(p.extra);
      (s > 65535 && err(11), ms > 65535 && err(15));
      var d = compression ? deflateSync(file, p) : file,
        l = d.length,
        c = crc();
      (c.p(file), files.push(mrg(p, { size: file.length, crc: c.d(), c: d, f, m, u: s != fn.length || (m && com.length != ms), o, compression })));
      var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
      ((tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms), (o += linc));
    }
    for (var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o, i2 = 0; i2 < files.length; ++i2) {
      var f = files[i2];
      (out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1)), (o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m)));
    }
    return (wzf(out, o, 0, files.length, cdl, oe), out);
  }
  function unzipSync(data, opts) {
    for (var files = Object.create(null), l = data.length, e = l - 22; b4(data, e) != 101010256; --e) (e < 0 || l - e > 65558) && err(13);
    var c = b2(data, e + 8),
      o = b4(data, e + 16);
    if (b4(data, e - 20) == 117853008) {
      var ze = b8(data, e - 12);
      b4(data, ze) == 101075792 && ((c = b4(data, ze + 32)), (o = b8(data, ze + 48)));
    }
    if (!c) return files;
    for (var fltr = opts && opts.filter, fnd = opts && opts.filenameDecoder, i2 = 0; i2 < c; ++i2) {
      var _a2 = zh(data, o, fnd),
        c_1 = _a2[0],
        mtm = _a2[1],
        sc = _a2[2],
        su = _a2[3],
        fn = _a2[4],
        no = _a2[5],
        ea = _a2[6],
        off = _a2[7],
        b = slzh(data, off);
      ((o = no),
        (o > l || b + sc > l || (c_1 == 8 && su > sc * 1032)) && err(13),
        (!fltr || fltr({ name: fn, compression: c_1, mtime: mtm, attrs: ea, size: sc, originalSize: su })) &&
          (c_1
            ? c_1 == 8
              ? (files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) }))
              : err(14, "unknown compression type " + c_1)
            : (files[fn] = slc(data, b, b + sc))));
    }
    return files;
  }
  var insecable = (t) =>
    String(t)
      .replace(/« /g, "« ")
      .replace(/ ([»?!:;])/g, " $1");
  function el(nom, props = {}, ...enfants) {
    let e = document.createElement(nom);
    for (let [k, v] of Object.entries(props))
      v == null ||
        v === !1 ||
        (k === "classe"
          ? (e.className = v)
          : k.startsWith("sur")
            ? e.addEventListener(k.slice(3), v)
            : k === "texte"
              ? (e.textContent = insecable(v))
              : e.setAttribute(k, v === !0 ? "" : v));
    for (let x3 of enfants.flat(4)) x3 != null && x3 !== !1 && e.append(x3);
    return e;
  }
  var TRACES = {
    balai: "M20 4l-7.5 7.5M9.5 9.5l5 5M8 11c-1 4-3 6-5 7l3 3c3-1 6-2 10-5M6.5 15.5l2 2",
    loupe: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 21 21",
    croix: "M6 6l12 12M18 6 6 18",
    liste: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
    maison: "M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-6h4v6",
    souffle: "M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.5 2.5 0 1 1-2.5 2.5",
    reglage: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    grille: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    tableau: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14",
    serveur: "M5 4h14v6H5zM5 14h14v6H5zM8 7h.01M8 17h.01",
    bulle: "M4 5h16v11H11l-5 4v-4H4z",
    dossier: "M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
    ouvrir: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
    baisser: "M12 4v11M7 11l5 5 5-5M5 20h14",
    copier: "M9 9h10v11H9zM5 15V4h10",
    etoile: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9Z",
    coche: "M5 12.5l4.5 4.5L19 7.5",
    imprimer: "M7 8V4h10v4M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3M7 14h10v6H7z",
    trouve: "M4 5h16M4 10h10M4 15h7M15 17l2.5 2.5L22 15",
    page: "M6 3h8l4 4v14H6zM14 3v4h4",
  };
  function icone(nom) {
    let s = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    return (
      s.setAttribute("viewBox", "0 0 24 24"),
      s.setAttribute("class", "i"),
      s.setAttribute("aria-hidden", "true"),
      p.setAttribute("d", TRACES[nom] || ""),
      s.append(p),
      s
    );
  }
  var espace = "",
    memoireDe = (nom) => {
      espace = nom ? nom + "." : "";
    },
    COMMUNS = /^(taille|theme|contraste|mouvement|compagnon|pilotage|rangement)$/,
    cleDe = (c) => "dossiers-au-clair." + (COMMUNS.test(c) ? "" : espace) + c,
    memoire = {
      lire(cle, defaut) {
        try {
          let v = localStorage.getItem(cleDe(cle));
          return v === null ? defaut : JSON.parse(v);
        } catch {
          return defaut;
        }
      },
      ecrire(cle, v) {
        try {
          return (localStorage.setItem(cleDe(cle), JSON.stringify(v)), !0);
        } catch {
          return !1;
        }
      },
    };
  var $ = (id) => document.getElementById(id),
    pluriel = (n, un, des) => n.toLocaleString("fr-FR") + " " + (n > 1 ? des : un),
    fin = 0;
  function annoncer(t) {
    (($("annonce").textContent = t),
      clearTimeout(fin),
      (fin = setTimeout(() => {
        $("annonce").textContent = "";
      }, 4500)));
  }
  var bouton = (classe, texte, action, ic, attributs = {}) => el("button", { type: "button", classe, surclick: action, ...attributs }, ic && icone(ic), texte);
  function telecharger(nom, contenu, type) {
    let u = URL.createObjectURL(new Blob([contenu], { type })),
      a = el("a", { href: u, download: nom });
    (document.body.append(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(u), 6e4));
  }
  async function copier(t, dit = "Copié.") {
    try {
      (await navigator.clipboard.writeText(t), annoncer(dit));
    } catch {
      let z = el("textarea", { classe: "invisible" });
      ((z.value = t), document.body.append(z), z.select());
      let ok = !1;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = !1;
      }
      (z.remove(), annoncer(ok ? dit : t));
    }
  }
  async function fichiersDe(entree, base2 = "") {
    let c = base2 + entree.name;
    if (entree.isFile) return [[c, await new Promise((o, n) => entree.file(o, n))]];
    let r = entree.createReader(),
      tout = [];
    for (;;) {
      let l = await new Promise((o, n) => r.readEntries(o, n));
      if (!l.length) break;
      for (let x3 of l) for (let y of await fichiersDe(x3, c + "/")) tout.push(y);
    }
    return tout;
  }
  function choix(id, texte, action, { dossier = !1, accept = "", classe = "bouton", ic = "dossier", plusieurs = !0 } = {}) {
    let x3 = el("input", {
      type: "file",
      id,
      classe: "invisible",
      tabindex: "-1",
      "aria-label": texte,
      webkitdirectory: dossier,
      multiple: plusieurs,
      accept: accept || void 0,
    });
    return (
      x3.addEventListener("change", () => {
        let l = [...x3.files].map((f) => [f.webkitRelativePath || f.name, f]);
        ((x3.value = ""), l.length && action(l));
      }),
      el(
        "span",
        {},
        bouton(classe, texte, () => x3.click(), ic),
        x3,
      )
    );
  }
  var segments = (titre2, l, v, action, id = "") =>
      el(
        "div",
        { classe: "choix", role: "group", "aria-label": titre2 },
        titre2 ? el("p", { texte: titre2 }) : null,
        el(
          "div",
          { classe: "segments" },
          l.map(([k, n]) =>
            el(
              "button",
              {
                type: "button",
                id: id ? id + "-" + k : void 0,
                classe: "segment",
                "aria-pressed": String(k === v),
                surclick: (e) => {
                  ([...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))), action(k));
                },
              },
              n,
            ),
          ),
        ),
      ),
    REGLAGES = [
      [
        "taille",
        "Taille du texte",
        [
          ["normal", "Normale"],
          ["grand", "Grande"],
          ["tres-grand", "Très grande"],
        ],
      ],
      [
        "theme",
        "Fond",
        [
          ["light", "Clair"],
          ["dark", "Sombre"],
        ],
      ],
      [
        "contraste",
        "Contraste",
        [
          ["normal", "Doux"],
          ["fort", "Renforcé"],
        ],
      ],
      [
        "mouvement",
        "Mouvements",
        [
          ["vivant", "Vivants"],
          ["sobre", "Sobres"],
        ],
      ],
      [
        "pilotage",
        "Volet pilotage : usages de l’IA",
        [
          ["ferme", "Fermé"],
          ["ouvert", "Ouvert"],
        ],
      ],
    ],
    voletIA = () => document.documentElement.dataset.pilotage === "ouvert";
  function appliquer() {
    for (let [k, , l] of REGLAGES) document.documentElement.dataset[k] = memoire.lire(k, l[0][0]);
  }
  function reglages() {
    $("choix").replaceChildren(
      ...REGLAGES.filter(([k]) => k !== "pilotage" || !modeAgents()).map(([k, t, l]) =>
        segments(t, l, document.documentElement.dataset[k] || l[0][0], (v) => {
          (memoire.ecrire(k, v), (document.documentElement.dataset[k] = v), k === "pilotage" && refaireVolet());
        }),
      ),
    );
    let d = $("d-affichage");
    d.showModal ? d.showModal() : d.setAttribute("open", "");
  }
  /* le volet s'ouvre ou se ferme : l'écran suit tout de suite */
  function refaireVolet() {
    if (vue === "constat" && !S2.carte) (S2.choisi === "ia" && (S2.choisi = S2.C.liste.length ? S2.C.liste[0].cle : "bien"), gauche(), choisir(S2.choisi), droite());
    vue === "direction" && direction();
  }
  var nomSur = (t, max2 = 60) =>
    String(t)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, " ")
      .trim()
      .slice(0, max2) || "direction";
  var TABLE = new Uint16Array(65536);
  for (let i2 = 0; i2 < 65536; i2++) {
    if (i2 > 591 && (i2 < 7680 || i2 > 7935)) {
      TABLE[i2] = 32;
      continue;
    }
    let c = String.fromCharCode(i2).normalize("NFD").charAt(0).toLowerCase();
    TABLE[i2] = c.length === 1 && /[a-z0-9œæ]/.test(c) ? c.charCodeAt(0) : 32;
  }
  function plier(texte) {
    let n = texte.length,
      t = new Uint16Array(Math.min(n, 16384)),
      s = "";
    for (let i2 = 0; i2 < n; i2 += 16384) {
      let k = Math.min(16384, n - i2);
      for (let j = 0; j < k; j++) t[j] = TABLE[texte.charCodeAt(i2 + j)];
      s += String.fromCharCode.apply(null, k === t.length ? t : t.subarray(0, k));
    }
    return s;
  }
  function plierMot(texte) {
    return plier(texte.normalize("NFC").replace(/œ/gi, "oe").replace(/æ/gi, "ae")).replace(/ +/g, " ").trim();
  }
  var VIDES = new Set(
    "a au aux avec ce ces cette d dans de des du elle en est et eux il ils je l la le les leur lui ma mais me meme mes moi mon ne nos notre nous on ou par pas pour qu que qui s sa se ses son sur ta te tes toi ton tu un une vos votre vous c j m n t y ete etre ai as avons ont comment quand quoi quel quelle quels quelles combien faut faire fait dois doit doivent peut peux lequel laquelle".split(
      " ",
    ),
  );
  function propre(t) {
    return String(t)
      .normalize("NFC")
      .replace(/[\u00a0\u2007\u202f]/g, " ")
      .replace(/[\u0000-\u0008\u000b-\u001f\u007f\u00ad\u200b-\u200d\ufeff]/g, "")
      .replace(/[ \t]+/g, " ")
      .trim();
  }
  function titreDepuisNom(nom) {
    return propre(nom.replace(/\.[a-z0-9]{1,5}$/i, "").replace(/_/g, " "));
  }
  function extension(nom) {
    let m = /\.([a-z0-9]{1,5})$/i.exec(nom);
    return m ? m[1].toLowerCase() : "";
  }
  function decouperDossier(dossier) {
    let m = /^\s*(\d{1,3})\s*[.\-_)]?\s+(.*)$/.exec(dossier) || /^\s*(\d{1,3})[.\-_)]\s*(.+)$/.exec(dossier);
    return m ? { numero: m[1], nom: m[2].trim() } : { numero: "", nom: dossier };
  }
  function distance(a, b, max2) {
    if (Math.abs(a.length - b.length) > max2) return max2 + 1;
    let avant = Array.from({ length: b.length + 1 }, (_, i2) => i2),
      plusTot = null;
    for (let i2 = 1; i2 <= a.length; i2++) {
      let ligne2 = [i2],
        mini = i2;
      for (let j = 1; j <= b.length; j++) {
        let cout = a[i2 - 1] === b[j - 1] ? 0 : 1,
          v = Math.min(avant[j] + 1, ligne2[j - 1] + 1, avant[j - 1] + cout);
        (plusTot && i2 > 1 && j > 1 && a[i2 - 1] === b[j - 2] && a[i2 - 2] === b[j - 1] && (v = Math.min(v, plusTot[j - 2] + 1)),
          (ligne2[j] = v),
          v < mini && (mini = v));
      }
      if (mini > max2) return max2 + 1;
      ((plusTot = avant), (avant = ligne2));
    }
    return avant[b.length];
  }
  var RELECTURE = "2027-12-31",
    TEXTES = {
      I2009: {
        nom: "Instruction DAF/DPACI/RES/2009/018 du 28 août 2009, services communs des collectivités (en vigueur, modifiée en 2014 et 2021)",
        url: "https://francearchives.gouv.fr/fr/circulaire/DPACI_RES_2009_018",
      },
      M2021: {
        nom: "Instruction DGPA/SIAF/2021/001 du 19 janvier 2021, marchés publics",
        url: "https://www.info.gouv.fr/upload/media/organization/0001/01/sites_default_files_contenu_piece-jointe_2021_01_commande_publique_referentiel_de_conservation_v1_def_.pdf",
      },
      CNIL: {
        nom: "Référentiel CNIL des durées de conservation, secteur social et médico-social (2023)",
        url: "https://www.cnil.fr/sites/default/files/2023-11/referentiel_durees_de_conservation_social_et_medico-social.pdf",
      },
      L2112: {
        nom: "Code du patrimoine, article L212-2 : élimination par accord avec l’administration des archives",
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019202835",
      },
      R21214: {
        nom: "Code du patrimoine, article R212-14 : toute élimination est interdite sans visa",
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042982389",
      },
      L2143: { nom: "Code du patrimoine, article L214-3 : sanctions", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019202937" },
      L2114: {
        nom: "Code du patrimoine, article L211-4 : ce que sont les archives publiques",
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032860057",
      },
    },
    L = (nom, motif, ans, sort, article, plus = {}) => ({ nom, motif, ans, sort, article, texte: "I2009", ...plus }),
    TYPES = [
      L(
        "Dossiers de personnes suivies (enfance, insertion, autonomie)",
        /\b(ase|aemo|aed|enfants? confies?|assistance educative|informations? preoccupantes?|signalements?|pupilles?|adoptions?|placements?|mineurs? non accompagnes?|mna|rsa|apa|pch|ash|mdph|mda|allocataires?|beneficiaires?|dossiers? sociaux|suivi social)\b/,
        0,
        "P",
        "",
        {
          texte: "CNIL",
          /* « adoption du budget », « placement financier », « signalement d'un nid de poule » : ce ne sont pas des personnes */
          sauf: /\badoptions? (du?|des|de la|de l) (budget|pv|proces|compte|deliberation|reglement|statuts?|plan|schema|rapport|ordre)|\bplacements? (financiers?|bancaires?|des? documents?|en rayon|de tresorerie|publicitaires?)|\bsignalements?\b.*\b(poules?|pannes?|voirie|routes?|incidents?|photocopieurs?|informatiques?|eclairage|travaux)\b|\b(voirie|routes?|informatique|dsi)\b.*\bsignalements?\b/,
          note: "Durées propres à chaque aide, jusqu’à 90 ans après la naissance pour certains dossiers de l’enfance. À voir avec les Archives.",
        },
      ),
      L("Délibérations", /\bdeliberations?\b/, 1, "C", "2.1"),
      L(
        "Procès-verbaux et comptes rendus d’assemblée ou de commission",
        /\b(proces verba(l|ux)|pv|comptes? rendus?|cr|releves? de decisions?)\b.*\b(assemblee|conseil|commission|bureau|comite)\b|\b(assemblee|conseil|commission|bureau|comite)\b.*\b(proces verba(l|ux)|pv|comptes? rendus?|cr|releves? de decisions?)\b/,
        1,
        "C",
        "1.1.3 et 3.1",
      ),
      L("Arrêtés", /\barretes?\b(?!.*\b(travail|maladie|temporaires?|circulation|stationnement)\b)/, 1, "C", "2.2.1"),
      L("Arrêtés temporaires (voirie)", /\barretes?\b.*\b(temporaires?|circulation|stationnement)\b/, 5, "T", "2.2.1"),
      L("Recueil des actes administratifs", /\b(recueils? des actes|raa)\b/, 1, "C", "2.2.3"),
      L("Convocations et dossiers préparatoires de séance", /\bconvocations?\b.*\b(assemblee|conseil|commission|seance|bureau)\b/, 1, "D", "1.1.1"),
      L("Bordereaux d’envoi au contrôle de légalité", /\bbordereaux? d envoi\b/, 1, "D", "2.3"),
      L("Discours, cartes de vœux, audiences", /\b(discours|cartes? de voeux|audiences?)\b/, 1, "T", "6"),
      L(
        "Budgets, comptes administratifs, comptes de gestion",
        /\b(budgets? (primitifs?|supplementaires?)|bp \d{4}|decisions? modificatives?|comptes? administratifs?|comptes? de gestion|orientations? budgetaires?|dob|rob)\b/,
        5,
        "C",
        "5 § 1",
      ),
      L("Préparation du budget", /\b(preparations?|preparatoires?)\b.*\bbudg|\bbudg\w*\b.*\b(preparations?|preparatoires?)\b/, 2, "T", "5 § 1.3"),
      L("Grand livre", /\bgrands? livres?\b/, 10, "C", "5 § 3.1"),
      L("Suivi budgétaire et trésorerie", /\b(suivis? budgetaires?|etats? de tresorerie)\b/, 1, "D", "5 § 3.1"),
      L("Factures", /\bfactures?\b/, 10, "D", "5 § 3.3"),
      L(
        "Mandats et bordereaux de mandats",
        /\b(bordereaux?( journal| journaux)?( des| de)? mandats?|mandats? de paiement|certificats? de paiement)\b/,
        10,
        "D",
        "5 § 3.3",
      ),
      L("Titres de recettes", /\btitres? de recettes?\b/, 10, "D", "5 § 3.2"),
      L("Bons de commande", /\bbons? de commande\b|\bbc \d/, 10, "D", "5 § 3.3", {
        note: "Un an suffit si le bon ne vaut pas engagement. La durée la plus longue est retenue.",
      }),
      L("Bons de livraison", /\bbons? de livraison\b/, 1, "D", "5 § 3.3"),
      L("Emprunts, garanties et lignes de trésorerie", /\b(emprunts?|garanties? d emprunts?|lignes? de tresorerie)\b/, 10, "D", "5 § 3.1 et 3.2", {
        fin: "la fin de l’emprunt ou du contrat",
      }),
      L("Subventions demandées sans suite", /\bsubventions?\b.*\b(sans suite|refus\w*|rejet\w*)\b/, 2, "D", "5 § 3.2"),
      L("Subventions", /\bsubventions?\b(?!.*\b(sans suite|refus\w*|rejet\w*)\b)/, 10, "T", "5 § 3.2 et 3.3", {
        note: "Reçues : à trier. Versées : éliminables, avec un échantillon possible.",
      }),
      L(
        "Offres et candidatures non retenues",
        /\b(offres?|plis|candidatures? (d )?entreprises?)\b.*\b(non retenue?s?|rejete\w*|ecarte\w*|evince\w*)\b/,
        5,
        "D",
        "procédure de passation",
        { texte: "M2021", dossier: !0, note: "À compter de la notification du marché. Un financement européen peut allonger la durée." },
      ),
      L("Dossier de consultation des entreprises", /\b(dce|dossiers? de consultation)\b/, 5, "D", "6 § 2", {
        dossier: !0,
        note: "Exemplaire vierge, non signé.",
      }),
      L("Procédures infructueuses ou sans suite", /\b(infructueu\w+|sans suite)\b/, 5, "D", "6 § 4.2 et 4.3", { dossier: !0 }),
      L(
        "Analyse des offres et procédure de passation",
        /\b(analyses? des offres|rao|ouverture des plis|registres? des (depots|retraits))\b/,
        5,
        "T",
        "procédure de passation",
        { texte: "M2021", dossier: !0 },
      ),
      L("Ordres de service, plannings de travaux", /\b(ordres? de service|plannings? (de|des) travaux)\b/, 10, "D", "6 § 5", { dossier: !0 }),
      L("Pièces de marché", /\b(marches?|mapa|ccap|cctp|dgd|doe|acte d engagement|avenants?|decomptes? generaux?|decompte general)\b/, 10, "T", "exécution", {
        texte: "M2021",
        dossier: !0,
        note: "À compter de la fin d’exécution du marché.",
        sauf: /\bmarches? (a suivre|nordiques?|a pied|arriere|populaires?|de noel|couverte?s?|aux|en plein air|blanches?|du travail|immobilier)|\b(en|mise en|bonne|chemin de) marche\b/,
      }),
      L(
        "Demandes de congés et d’absence",
        /\b(conges?|rtt|artt|absences?)\b(?!.*\b(maladie|longue|maternite|bilans?|regles?|reglements?|notes?|procedures?)\b)/,
        2,
        "D",
        "2 § 3.4",
        { note: "Demandes et justificatifs non rangés dans le dossier de l’agent." },
      ),
      L("Fiches horaires et pointages", /\b(fiches? horaires?|pointages?|badgeages?|feuilles? de temps)\b/, 5, "D", "2 § 3.4"),
      L("Bulletins de paie", /\b(bulletins? de (paie|paye|salaires?)|fiches? de paie)\b/, 5, "D", "2 § 3.2", { personnes: !0 }),
      L("Frais de déplacement et ordres de mission", /\b(etats? de frais|frais de deplacements?|notes? de frais|ordres? de mission)\b/, 10, "D", "2 § 3.5"),
      L("Recrutement : candidatures et jurys", /\b(candidatures?|jurys?|recrutements?|cv|curriculum|lettres? de motivation)\b/, 10, "T", "2 § 1", {
        personnes: !0,
        note: "Pour les candidats non retenus, la protection des données peut imposer un retrait plus rapide du dossier partagé.",
      }),
      L(
        "Demandes et attestations de formation",
        /\b(formations?)\b.*\b(demandes?|attestations?|inscriptions?)\b|\b(demandes?|attestations?|inscriptions?)\b.*\bformations?\b/,
        5,
        "D",
        "2 § 4.1.5",
      ),
      L("Plans et bilans de formation", /\b(plans?|bilans?)\b.*\bformations?\b/, 5, "C", "2 § 2.1"),
      L("Convocations aux visites médicales", /\bvisites? medicales?\b/, 2, "D", "2 § 4.1.6", { personnes: !0 }),
      L(
        "Dossiers et arrêtés de carrière",
        /\b(dossiers? (individuels?|de carriere|d agents?|du personnel)|carrieres?|entretiens? (professionnels?|annuels?)|evaluations? annuelles?|nominations?|titularisations?|avancements?)\b/,
        90,
        "P",
        "2 § 4",
        { personnes: !0, note: "90 ans après la naissance de l’agent. Le dossier original est tenu par les ressources humaines." },
      ),
      L("Demandes de stage refusées", /\bstages?\b.*\b(refus\w*|rejet\w*|non retenue?s?)\b/, 2, "D", "2 § 4.2"),
      L("Rapports de stage", /\brapports? de stages?\b/, 2, "T", "2 § 4.2"),
      L("Bilan social", /\b(bilans? socia(l|ux)|rapport social unique|rsu)\b/, 5, "C", "2 § 11"),
      L("Instances du personnel", /\b(ctp|chsct|chs|cst|cap)\b/, 5, "C", "2 § 5", {
        sauf: /\bcap (cuisine|coiffure|patisserie|boulanger\w*|petite enfance|sur|vers|a tenir|pro)\b|\b(apprentis?|diplomes?|bep|bac)\b|\b(donner|fixer|le|un|nouveau) cap\b|\bchs\b.*\b(chauffage|chaufferie)\b/,
      }),
      L("Registres de sécurité et risques professionnels", /\b(registres? (d hygiene|de securite|sst)|duerp|document unique)\b/, 5, "C", "2 § 6.4"),
      L("Saisies sur salaire", /\bsaisies? sur salaires?\b/, 5, "D", "2 § 4.1.7", { personnes: !0 }),
      L(
        "Acquisitions et ventes de biens",
        /\b(acquisitions?|alienations?|cessions?|ventes?)\b.*\b(terrains?|immeubles?|parcelles?|proprietes?|batiments?)\b/,
        30,
        "C",
        "3 § 3",
      ),
      L("Locations et mises à disposition", /\b(baux|bail|locations?|mises? a disposition)\b/, 10, "D", "3 § 1.1", { fin: "la fin du contrat" }),
      L("Amiante, radon, salubrité", /\b(amiante|radon|salubrite|dta)\b/, 10, "C", "3 § 1.3"),
      L("Commission de sécurité", /\bcommissions? de securite\b/, 2, "C", "3 § 1.2"),
      L("Permis de construire et déclarations de travaux", /\b(permis de construire|declarations? de travaux)\b/, 1, "C", "3 § 1.3"),
      L("Entretien courant des bâtiments", /\b(entretiens? courants?|bons? d intervention|demandes? d intervention)\b/, 10, "D", "3 § 1.3"),
      L(
        "Carnets de bord, carburant, plannings de véhicules",
        /\b(carnets? de bord|carburants?|releves? kilometriques?)\b|\bplannings?\b.*\bvehicules?\b/,
        2,
        "D",
        "3 § 4.4",
      ),
      L("Cartes grises et cessions de véhicules", /\b(cartes? grises?|immatriculations?)\b/, 10, "D", "3 § 4.2", { fin: "la cession du véhicule" }),
      L("Inventaires", /\binventaires?\b/, 5, "C", "3 § 1.1"),
      L("Contentieux", /\b(contentieux|litiges?|requetes?|tribunal|recours)\b/, 1, "T", "4 § 2.1", {
        fin: "la fin des voies de recours",
        sauf: /\brecours (a|au|aux) \w|\brequetes? (sql|oracle|excel|bo|power)\b/,
      }),
      L("Consultations juridiques", /\bconsultations? juridiques?\b/, 10, "T", "4 § 1"),
      L("Polices d’assurance", /\b(polices? d assurance|contrats? d assurance)\b/, 5, "D", "4 § 3.1", { fin: "la fin du contrat" }),
      L("Sinistres", /\bsinistres?\b/, 30, "T", "4 § 3.2", { note: "30 ans avec dommages corporels, 10 ans sans. La durée la plus longue est retenue." }),
      L("Maquettes et préparations de publications", /\b(maquettes?|bon a tirer)\b|\bbat\b(?=.*\b(affiches?|plaquettes?|flyers?|brochures?|magazines?|depliants?|invitations?|imprimeurs?|impressions?|couvertures?)\b)|\b(affiches?|plaquettes?|flyers?|brochures?|magazines?|depliants?|invitations?|imprimeurs?|impressions?|couvertures?)\b.*\bbat\b/, 1, "D", "9 § 2.1"),
      L("Affiches, plaquettes, publications", /\b(affiches?|plaquettes?|flyers?|brochures?|publications?)\b/, 1, "C", "9 § 2.1", {
        note: "Le produit fini est conservé, pas les préparations.",
      }),
      L("Revues de presse", /\b(revues?|panoramas?|dossiers?) de presse\b/, 1, "T", "11 § 2"),
      L("Autorisations de droit à l’image", /\bdroits? a l image\b/, 0, "D", "9 § 2.4", { fin: "la vie des personnes concernées" }),
      L("Correspondance avec les prestataires informatiques", /\b(correspondances?|courriers?)\b.*\b(prestataires?|editeurs?)\b/, 5, "D", "12 § 4"),
      L("Schéma directeur informatique", /\bschemas? directeurs?\b/, 5, "C", "12 § 1"),
      L("Bordereaux d’élimination et de versement", /\bbordereaux? d(e|) ?(eliminations?|versements?)\b/, 5, "C", "10 § 2"),
    ],
    FORCE = { P: 4, C: 3, T: 2, D: 1 },
    deReference = (nomPlie) =>
      /\b(regles?|reglements?|procedures?|guides?|modeles?|formulaires?|trames?|chartes?|modes? d emploi|notices?|fiches? action|referentiels?|types?|imprimes?|vierges?)\b/.test(
        nomPlie,
      );
  function typeDe(nomPlie, dossiersPlies = []) {
    let tout = dossiersPlies.join(" ") + " " + nomPlie,
      parmi = (t) => {
        let l = TYPES.filter((x3) => x3.motif.test(t) && !(x3.sauf && x3.sauf.test(tout)));
        if (!l.length) return null;
        let m21 = l.filter((x3) => x3.texte === "M2021" && x3.sort === "D");
        return m21.length && l.every((x3) => x3.texte === "M2021" || /^6/.test(x3.article))
          ? m21[0]
          : [...l].sort((a, b) => FORCE[b.sort] - FORCE[a.sort] || b.ans - a.ans)[0];
      },
      p = parmi(dossiersPlies.join(" "));
    if (p && p.sort === "P") return p;
    let n = parmi(nomPlie);
    if (deReference(nomPlie)) return n && FORCE[n.sort] > 2 ? n : null;
    if (n) return n;
    for (let i2 = dossiersPlies.length - 1; i2 >= 0; i2--) {
      let t = parmi(dossiersPlies[i2]);
      if (t) return { ...t, heritage: i2 };
    }
    return null;
  }
  var SORTS = { D: "élimination après visa", T: "tri avec les Archives", C: "conservation définitive", P: "durée propre à chaque dossier" };
  var cellule = (v) => {
      let s = String(v ?? "");
      return (/^\s*[=+\-@\t\r|]/.test(s) && (s = "'" + s), '"' + s.replace(/"/g, '""') + '"');
    },
    csv = (lignes) =>
      "\uFEFF" +
      lignes.map((l) => l.map(cellule).join(";")).join(`\r
`) +
      `\r
`;
  function nirValide(brut) {
    let n = brut.replace(/[\s.\-]/g, "").toUpperCase();
    if (!/^[1278]\d{4}(?:\d{2}|2A|2B)\d{6}\d{2}$/.test(n)) return !1;
    let corps = n.slice(0, 13).replace("2A", "19").replace("2B", "18");
    return 97 - Number(BigInt(corps) % 97n) === Number(n.slice(13));
  }
  function ibanValide(brut) {
    let t = brut.replace(/\s/g, "").toUpperCase();
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(t)) return !1;
    let r = 0;
    for (let c of t.slice(4) + t.slice(0, 4)) r = Number(String(r) + (c >= "A" ? String(c.charCodeAt(0) - 55) : c)) % 97;
    return r === 1;
  }
  var RE_CIVILITE = new RegExp("(?<![\\p{L}\\d])(?:M\\.|Mme|Mlle|Monsieur|Madame)\\s+((?:\\p{Lu}[\\p{Ll}\\-]+\\s+)?\\p{Lu}[\\p{L}'’\\-]{2,})", "gu");
  var MARQUES = new Set(
      "vf def definitif definitive final finale ok copie copy brouillon relu relue modifie modifiee modif maj corrige corrigee valide validee".split(" "),
    ),
    AU_BORD = new Set("nouveau nouvelle ancien ancienne old new".split(" "));
  function nomSansVersion(nom) {
    let t = plierMot(nom.replace(/\s*\(\d{1,2}\)\s*$/, ""))
        .replace(/\bmise? a jour\b/g, " ")
        .split(/ +/)
        .filter(Boolean),
      l = [];
    for (let i2 = 0; i2 < t.length; i2++) {
      if (/^v\d{1,2}$/.test(t[i2])) {
        for (; /^\d{1,2}$/.test(t[i2 + 1] || "");) i2++;
        continue;
      }
      if ((t[i2] === "v" || t[i2] === "version") && (/^\d{1,2}$/.test(t[i2 + 1] || "") || i2 === t.length - 1)) {
        for (; /^\d{1,2}$/.test(t[i2 + 1] || "");) i2++;
        continue;
      }
      if (MARQUES.has(t[i2])) {
        /^cop/.test(t[i2]) && /^(de|of)$/.test(t[i2 + 1] || "") && i2++;
        continue;
      }
      l.push(t[i2]);
    }
    for (; l.length > 1 && AU_BORD.has(l[0]);) l.shift();
    for (; l.length > 1 && AU_BORD.has(l[l.length - 1]);) l.pop();
    return l.join(" ");
  }
  var VAGUES =
    /^(document|doc|sans titre|nouveau( document.*)?|scan|numerisation|img|image|photo|copie|fichier|book|classeur|feuille|presentation|untitled|new|test|divers|autre|a (trier|voir|classer|ranger|faire)|tmp)?( ?\d+)*$/;
  function nomPeuClair(nom) {
    let n = plierMot(nom);
    return n.replace(/[^a-z]/g, "").length < 4 || VAGUES.test(n)
      ? "Nom trop vague"
      : nom.length > 24 && !/[\s_\-.]/.test(nom.trim())
        ? "Mots collés, difficile à lire"
        : "";
  }
  var DOSSIERS_VAGUES =
      /^(divers|autres?|a (trier|voir|classer|ranger)|en vrac|vrac|nouveau dossier.*|new folder.*|tmp|temp|old|ancien|sauvegarde|backup|copies?|copies? (de|du|des) .*|.* copie( \d+)?|copy of .*|.* copy( \d+)?|doublons?|archives?)$/,
    dossierVague = (d) => DOSSIERS_VAGUES.test(plierMot(d));
  var PLACARD = /(^|\/)[^/]*\b(old|anciens?|anciennes?|archives?|obsoletes?|perimes?|sauvegardes?|backup|corbeille|a supprimer)\b[^/]*\//,
    auPlacard = (chemin) => PLACARD.test(plierMot2(chemin)),
    plierMot2 = (c) => c.split("/").map(plierMot).join("/"),
    enVrac = (c) => c.split("/").slice(0, -1).some(dossierVague),
    FINI = / (vf|def|definitif|definitive|final|finale|valide|validee|signe|signee) /,
    ESQUISSE = / (brouillon|projet|copie|copy|a relire|en cours|provisoire|draft) /;
  function rangDe(nom) {
    let n = " " + plierMot(nom) + " ",
      v = / (?:v|version) ?(\d{1,2})(?: (\d{1,2}))? /.exec(n),
      copie = /\(\d{1,2}\)\s*$/.test(nom) || / copie | copy /.test(n);
    return {
      v: v ? +v[1] + +(v[2] || 0) / 100 : null,
      etat: FINI.test(n) ? 2 : ESQUISSE.test(n) || copie ? 0 : 1,
      marque: !!v || FINI.test(n) || ESQUISSE.test(n) || copie,
    };
  }
  function comparer(a, b) {
    return a.r.v !== null && b.r.v !== null && a.r.v !== b.r.v
      ? a.r.v - b.r.v
      : a.placard !== b.placard
        ? a.placard
          ? -1
          : 1
        : a.r.etat !== b.r.etat
          ? a.r.etat - b.r.etat
          : a.t - b.t;
  }
  function parentes(fichiers2) {
    let liens = new Map(),
      f = fichiers2.map((x3, i2) => ({ ...x3, i: i2, r: rangDe(x3.n), placard: auPlacard(x3.c) })),
      par = (cle) => {
        let m = new Map();
        return (
          f.forEach((x3) => {
            let k = cle(x3);
            k && (m.has(k) || m.set(k, []), m.get(k).push(x3));
          }),
          [...m.values()].filter((g) => g.length > 1)
        );
      };
    for (let g of par((x3) => x3.h)) {
      let bon2 = [...g].sort(
        (a, b) =>
          a.placard - b.placard ||
          enVrac(a.c) - enVrac(b.c) ||
          b.r.etat - a.r.etat ||
          /\bcopie|\(\d+\)\s*$/i.test(a.n) - /\bcopie|\(\d+\)\s*$/i.test(b.n) ||
          (a.c.includes("/") ? 0 : 1) - (b.c.includes("/") ? 0 : 1) ||
          a.c.split("/").length - b.c.split("/").length ||
          (a.c < b.c ? -1 : 1),
      )[0];
      g.forEach((x3) => {
        x3 !== bon2 && liens.set(x3.i, { vers: bon2.i, genre: "copie" });
      });
    }
    for (let g of par((x3) => {
      let n = nomSansVersion(x3.n);
      return n.length > 3
        ? plierMot2(
            x3.c
              .split("/")
              .slice(0, -1)
              .filter((p) => !auPlacard(p + "/"))
              .join("/"),
          ) +
            "|" +
            n
        : "";
    })) {
      let seuls = g.filter((x3) => !liens.has(x3.i));
      if (
        seuls.length < 2 ||
        (new Set(seuls.map((x3) => plierMot(x3.n))).size < 2 && !seuls.some((x3) => x3.placard)) ||
        !seuls.some((x3) => x3.r.marque || x3.placard)
      )
        continue;
      let bon2 = seuls.reduce((a, b) => (comparer(b, a) > 0 ? b : a));
      seuls.forEach((x3) => {
        x3 !== bon2 && comparer(x3, bon2) < 0 && !(plierMot(x3.n) === plierMot(bon2.n) && !x3.placard) && liens.set(x3.i, { vers: bon2.i, genre: "version" });
      });
    }
    for (let [i2, l] of liens) {
      let k = l.vers,
        n = 0;
      for (; liens.has(k) && n++ < 9;) k = liens.get(k).vers;
      k !== i2 && liens.set(i2, { ...l, vers: k });
    }
    return liens;
  }
  var QUOI = {
      libre: { nom: "À supprimer sans visa", court: "Sans visa", aide: "Copies exactes, versions dépassées, fichiers techniques" },
      visa: { nom: "À proposer au visa", court: "Visa", aide: "Durée de conservation écoulée, élimination prévue par les textes" },
      trier: { nom: "À trier avec les Archives", court: "Tri", aide: "Durée écoulée, une partie peut être conservée" },
      verser: { nom: "À proposer aux Archives", court: "Archives", aide: "Durée écoulée, conservation définitive prévue" },
      decider: { nom: "À décider", court: "À décider", aide: "Type non reconnu, ou durée qui dépend d’un événement" },
      garder: { nom: "À garder", court: "À garder", aide: "Encore utile, ou durée non écoulée" },
    },
    TECHNIQUE = /^(~\$.*|~.*\.tmp|.*\.(tmp|temp|crdownload|part)|thumbs\.db|desktop\.ini|\.ds_store|\._.*|ehthumbs.*)$/i,
    SENSIBLE =
      /\b(cv|curriculum|rib|iban|cni|carte (nationale )?d identite|passeport|bulletins? de (paie|salaire)|fiche de paie|arret (de travail|maladie)|certificat medical|casier|jugement|avis d imposition|livret de famille|acte de naissance|carte vitale|attestation (caf|cpam|securite sociale))\b/,
    estSensible = (nom) => SENSIBLE.test(plierMot(nom)),
    anneeDansNom = (c) => Math.max(0, ...(c.match(/(?<!\d)(?:19[89]\d|20\d\d)(?!\d)/g) || []).map(Number).filter((a) => a <= new Date().getFullYear()));
  /* Un logiciel installé dans un dossier partagé (bibliothèques, extensions, code) n'est pas un document : on n'y touche pas.
     Reconnu par des dossiers au nom convenu, puis par la part de fichiers de code. */
  var DOSSIER_LOGICIEL =
      /^(node_modules|bower_components|site-packages|dist-packages|__pycache__|\.?venv|virtualenv|\.git|\.svn|\.hg|\.tox|\.idea|\.vscode|\.vs|\.gradle|\.mypy_cache|\.pytest_cache|\.ruff_cache|program files( \(x86\))?|windowsapps|[^/]+\.(app|framework|egg-info|dist-info|bundle|xcodeproj))$/i,
    CODE =
      /^(py|pyc|pyo|pyd|pyi|pyx|pxd|pxi|ipynb|h|hpp|hxx|c|cc|cpp|cxx|o|a|so|dylib|dll|lib|pdb|sys|js|mjs|cjs|ts|tsx|jsx|map|scss|less|vue|java|class|jar|rb|php|pl|pm|tcl|enc|f|f90|go|rs|swift|cs|vb|mo|po|whl|typed|toml|lock|nib|strings)$/,
    PROGRAMME = /^(exe|dll|pyd|so|dylib|msi|jar)$/,
    reperes = new WeakMap();
  function logiciels(fichiers2) {
    if (reperes.has(fichiers2)) return reperes.get(fichiers2);
    let noms3 = new Map(),
      env = new Set(),
      n = new Map();
    for (let f of fichiers2) if (/(^|\/)pyvenv\.cfg$/i.test(f.c)) env.add(f.c.split("/").slice(0, -1).join("/"));
    let connu = (c) => {
      let p = c.split("/"),
        ici2 = "";
      for (let k = 0; k < p.length - 1; k++) {
        ici2 = ici2 ? ici2 + "/" + p[k] : p[k];
        if (DOSSIER_LOGICIEL.test(p[k]) || env.has(ici2)) return ici2;
      }
      return "";
    };
    for (let f of fichiers2) {
      let d = connu(f.c);
      if (d) {
        noms3.set(d, (noms3.get(d) || 0) + 1);
        continue;
      }
      let p = f.c.split("/"),
        code = CODE.test(extension(f.c)),
        programme = PROGRAMME.test(extension(f.c)),
        ici2 = "";
      for (let k = 0; k < p.length - 1; k++) {
        ici2 = ici2 ? ici2 + "/" + p[k] : p[k];
        let x3 = n.get(ici2) || [0, 0, 0];
        (x3[0]++, code && x3[1]++, programme && x3[2]++, n.set(ici2, x3));
      }
    }
    /* le plus haut dossier où le code domine (40 fichiers, trois sur cinq), ou un logiciel complet avec ses programmes et sa documentation */
    let parts2 = [...n].filter(([, x3]) => (x3[0] >= 40 && x3[1] / x3[0] >= 0.6) || (x3[0] >= 200 && x3[2] >= 5 && x3[1] / x3[0] >= 0.35)).map((x3) => x3[0]).sort((a, b) => a.length - b.length),
      garde = new Set();
    for (let d of parts2) if (![...garde].some((g) => d.startsWith(g + "/"))) (garde.add(d), noms3.set(d, n.get(d)[0]));
    let test = (c) => {
        if (connu(c)) return !0;
        if (!garde.size) return !1;
        for (let i2 = c.indexOf("/"); i2 > 0; i2 = c.indexOf("/", i2 + 1)) if (garde.has(c.slice(0, i2))) return !0;
        return !1;
      },
      R = { test, dossiers: [...noms3].sort((a, b) => b[1] - a[1]) };
    return (reperes.set(fichiers2, R), R);
  }
  function analyser(fichiers2, { statut = "public", gel = !1, probable = !1, maintenant = Date.now(), ans = 3 } = {}) {
    let cette = new Date(maintenant).getFullYear(),
      l = fichiers2.map((f, i2) => {
        let nom = f.c.split("/").pop(),
          dossiers = f.c.split("/").slice(0, -1),
          n = titreDepuisNom(nom);
        return {
          ...f,
          i: i2,
          nom,
          n,
          e: extension(nom),
          dossiers,
          t: f.p || f.m || 0,
          annee: Math.max(new Date(f.p || f.m || maintenant).getFullYear(), anneeDansNom(f.c)),
        };
      }),
      LOG = logiciels(fichiers2),
      logiciel = l.map((f) => LOG.test(f.c)),
      technique = l.map((f, i2) => logiciel[i2] || TECHNIQUE.test(f.nom) || f.o === 0),
      liens = parentes(
        l.map((f, i2) => (technique[i2] ? { c: "technique/" + i2, n: "technique " + i2, t: 0, h: "" } : { c: f.c, n: f.n, t: f.t, h: f.h || "" })),
      ),
      parDossier = new Map();
    l.forEach((f) => {
      let k = f.dossiers.join("/");
      parDossier.set(k, Math.max(parDossier.get(k) || 0, f.annee));
    });
    let plies = new Map(),
      plie = (d) => (plies.has(d) || plies.set(d, plierMot(decouperDossier(d).nom)), plies.get(d));
    return l.map((f, i2) => {
      let rendre = (quoi, raison, plus = {}) => ({ ...f, quoi, raison, sensible: estSensible(f.n), ...plus });
      if (logiciel[i2]) return { ...rendre("garder", "Morceau d’un logiciel : ne pas y toucher", { genre: "logiciel" }), sensible: !1 };
      if (technique[i2]) return rendre("libre", f.o === 0 ? "Fichier vide" : "Fichier technique, créé par un logiciel", { genre: "technique" });
      let lien = liens.get(i2);
      if (lien && lien.genre === "copie")
        return rendre(
          "libre",
          probable ? "Copie probable (même nom, même taille) : « " + l[lien.vers].c + " »" : "Copie exacte de « " + l[lien.vers].nom + " »",
          { genre: "copie", garde: lien.vers },
        );
      let type = statut === "public" ? typeDe(plierMot(f.n), f.dossiers.map(plie)) : null,
        vieux = cette - f.annee,
        selon = type && type.heritage !== void 0 ? " (d’après le dossier « " + f.dossiers[type.heritage] + " »)" : "";
      if (lien && type && /[CP]/.test(type.sort))
        return rendre("decider", "Semble dépassée par « " + l[lien.vers].nom + " », mais ce type de document se conserve", {
          genre: "versionc",
          garde: lien.vers,
          type,
        });
      if (lien) return rendre("libre", "Version dépassée par « " + l[lien.vers].nom + " »", { genre: "version", garde: lien.vers });
      if (!type && statut === "public" && deReference(plierMot(f.n)) && vieux > ans)
        return rendre("decider", "Modèle ou règle sans changement depuis " + f.annee + " : toujours en vigueur ?", { genre: "reference" });
      if (!type)
        return vieux > Math.max(ans, 5)
          ? rendre("decider", "Rien de modifié depuis " + f.annee + ", type non reconnu", { genre: "ancien" })
          : rendre("garder", "Fichier récent", { genre: "recent" });
      if (type.sort === "P") return rendre(vieux > 5 ? "decider" : "garder", type.nom + " : " + type.note, { genre: "personnes", type });
      let depuis = type.dossier ? parDossier.get(f.dossiers.join("/")) : f.annee,
        libre = depuis + type.ans + 1;
      return libre <= cette
        ? gel
          ? rendre("garder", type.nom + " : durée écoulée, mais suppression suspendue (contentieux, contrôle ou audit)", { genre: "gel", type, depuis, libre })
          : type.fin
            ? rendre("decider", type.nom + " : la durée part de " + type.fin, { genre: "evenement", type, depuis, libre })
            : rendre(
                { D: "visa", T: "trier", C: "verser" }[type.sort],
                type.nom + " : " + type.ans + (type.ans > 1 ? " ans, écoulés" : " an, écoulé") + " depuis fin " + (libre - 1) + selon,
                { genre: "type", type, depuis, libre },
              )
        : rendre("garder", type.nom + " : à garder jusqu’à fin " + (libre - 1), { genre: "delai", type, depuis, libre });
    });
  }
  function groupes(l) {
    let m = new Map();
    for (let f of l) {
      if (f.quoi === "garder") continue;
      let k = f.quoi + "|" + (f.genre === "type" || f.genre === "evenement" || f.genre === "personnes" ? f.type.nom : f.genre);
      (m.has(k) || m.set(k, { cle: k, quoi: f.quoi, genre: f.genre, type: f.type, fichiers: [] }), m.get(k).fichiers.push(f));
    }
    let TITRES2 = {
        technique: "Fichiers techniques et fichiers vides",
        copie: "Copies",
        version: "Versions dépassées",
        versionc: "Anciennes versions de documents à conserver",
        reference: "Modèles et règles à relire",
        ancien: "Fichiers anciens, type non reconnu",
      },
      ordre = Object.keys(QUOI),
      RANG = { technique: 0, copie: 1, version: 2 };
    return [...m.values()]
      .map((g) => ({ ...g, titre: TITRES2[g.genre] || g.type.nom, octets: g.fichiers.reduce((s, f) => s + (f.o || 0), 0) }))
      .sort((a, b) => ordre.indexOf(a.quoi) - ordre.indexOf(b.quoi) || (RANG[a.genre] ?? 9) - (RANG[b.genre] ?? 9) || b.fichiers.length - a.fichiers.length);
  }
  function lignesBordereau(fichiers2) {
    let m = new Map();
    for (let f of fichiers2) {
      let s = decouperDossier(f.dossiers[0] || "").nom || "Racine",
        k = s + "|" + f.type.nom;
      m.has(k) || m.set(k, { service: s, type: f.type, n: 0, octets: 0, de: 9999, a: 0 });
      let x3 = m.get(k);
      (x3.n++, (x3.octets += f.o || 0), (x3.de = Math.min(x3.de, f.annee)), (x3.a = Math.max(x3.a, f.annee)));
    }
    return [...m.values()].sort((a, b) => a.service.localeCompare(b.service, "fr", { numeric: !0 }) || a.type.nom.localeCompare(b.type.nom, "fr"));
  }
  var reference = (t) =>
      t.texte === "I2009"
        ? "Instruction 2009/018" + (t.article ? ", " + t.article : "")
        : t.texte === "M2021"
          ? "Instruction 2021/001, " + t.article
          : TEXTES[t.texte].nom,
    sortDe = (t) => SORTS[t.sort];
  function volume(o) {
    let u = ["octets", "Ko", "Mo", "Go", "To"],
      i2 = 0,
      v = o;
    for (; v >= 1e3 && i2 < 4;) ((v /= 1e3), i2++);
    return (i2 && v < 100 ? v.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : Math.round(v).toLocaleString("fr-FR")) + " " + (o < 2 ? "octet" : u[i2]);
  }
  function progres(valides2, chemins) {
    let la = new Set(chemins),
      faits = valides2.filter((f) => !la.has(f.c));
    return { faits: faits.length, reste: valides2.length - faits.length, octets: faits.reduce((s, f) => s + (f.o || 0), 0) };
  }
  function arbre(liste2) {
    let neuf = (nom, chemin) => ({ nom, chemin, n: 0, o: 0, par: {}, enfants: new Map(), fichiers: [] }),
      racine = neuf("", "");
    for (let f of liste2) {
      let x3 = racine,
        ajoute = (y) => {
          (y.n++, (y.o += f.o || 0));
          let p = y.par[f.quoi] || (y.par[f.quoi] = { n: 0, o: 0 });
          (p.n++, (p.o += f.o || 0));
        };
      ajoute(x3);
      for (let d of f.dossiers) (x3.enfants.has(d) || x3.enfants.set(d, neuf(d, x3.chemin ? x3.chemin + "/" + d : d)), (x3 = x3.enfants.get(d)), ajoute(x3));
      x3.fichiers.push(f);
    }
    return racine;
  }
  function decouper(items, x3, y, l, h) {
    let total2 = items.reduce((s, i2) => s + i2.v, 0),
      sortie = [];
    if (!total2 || l <= 0 || h <= 0) return sortie;
    let k = (l * h) / total2,
      reste = items.map((i2) => ({ i: i2, a: i2.v * k }));
    for (; reste.length;) {
      let cote = Math.min(l, h),
        pire = (r) => {
          let s2 = r.reduce((t, z) => t + z.a, 0),
            mx = Math.max(...r.map((z) => z.a)),
            mn = Math.min(...r.map((z) => z.a));
          return Math.max((cote * cote * mx) / (s2 * s2), (s2 * s2) / (cote * cote * mn));
        },
        n = 1;
      for (; n < reste.length && pire(reste.slice(0, n + 1)) <= pire(reste.slice(0, n));) n++;
      let rang = reste.slice(0, n),
        s = rang.reduce((t, z) => t + z.a, 0),
        e = s / cote,
        d = 0;
      for (let z of rang) {
        let c = z.a / e;
        (sortie.push(l >= h ? { item: z.i, x: x3, y: y + d, l: e, h: c } : { item: z.i, x: x3 + d, y, l: c, h: e }), (d += c));
      }
      (l >= h ? ((x3 += e), (l -= e)) : ((y += e), (h -= e)), (reste = reste.slice(n)));
    }
    return sortie;
  }
  var x2 = (t) =>
      String(t ?? "")
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;"),
    run = (t, o = {}) =>
      `<w:r><w:rPr>${o.gras ? "<w:b/>" : ""}${o.italique ? "<w:i/>" : ""}${o.couleur ? `<w:color w:val="${o.couleur}"/>` : ""}${o.taille ? `<w:sz w:val="${o.taille}"/><w:szCs w:val="${o.taille}"/>` : ""}</w:rPr><w:t xml:space="preserve">${x2(t)}</w:t></w:r>`,
    runs = (t, o) =>
      Array.isArray(t)
        ? t.map((y) => (typeof y == "string" ? run(y, o) : run(y.t, { ...o, ...y }))).join("")
        : t && typeof t == "object"
          ? run(t.t, { ...o, ...t })
          : run(t, o),
    titre = (t) => `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr>${run(t)}</w:p>`,
    inter = (t) => `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>${run(t)}</w:p>`,
    para = (t, o) => `<w:p>${runs(t, o)}</w:p>`,
    puce = (t) => `<w:p><w:pPr><w:pStyle w:val="ListBullet"/></w:pPr>${runs(t)}</w:p>`;
  function tableau(colonnes, lignes) {
    let l = colonnes.reduce((s, c) => s + c[1], 0),
      cellule2 = (t, c, o = {}) =>
        `<w:tc><w:tcPr><w:tcW w:w="${c[1]}" w:type="dxa"/>${o.fond ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fond}"/>` : ""}</w:tcPr>${String(t ?? "")
          .split(
            `
`,
          )
          .map((z) => `<w:p><w:pPr><w:pStyle w:val="Cellule"/>${c[2] ? '<w:jc w:val="right"/>' : ""}</w:pPr>${run(z, o)}</w:p>`)
          .join("")}</w:tc>`;
    return `<w:tbl><w:tblPr><w:tblStyle w:val="Grille"/><w:tblW w:w="${l}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${colonnes.map((c) => `<w:gridCol w:w="${c[1]}"/>`).join("")}</w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${colonnes.map((c) => cellule2(c[0], c, { gras: !0, fond: "E4F2EF" })).join("")}</w:tr>${lignes.map((r) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${colonnes.map((c, i2) => cellule2(r[i2], c)).join("")}</w:tr>`).join("")}</w:tbl><w:p/>`;
  }
  var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',
    P = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
`,
    police = '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/>',
    STYLES =
      P +
      `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${police}<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="110" w:line="269" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="160"/></w:pPr><w:rPr>${police}<w:b/><w:color w:val="0E5A5E"/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="260" w:after="100"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr>${police}<w:b/><w:color w:val="0E5A5E"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr><w:spacing w:after="60"/></w:pPr></w:style>
<w:style w:type="paragraph" w:customStyle="1" w:styleId="Cellule"><w:name w:val="Cellule"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="40" w:after="40" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style>
<w:style w:type="table" w:customStyle="1" w:styleId="Grille"><w:name w:val="Grille"/><w:tblPr><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map((b) => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="9DB8B4"/>`).join("")}</w:tblBorders><w:tblCellMar><w:left w:w="90" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`,
    NUM =
      P +
      `<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="400" w:hanging="260"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
  function word(corps, { paysage = !1, nom = "", pied: pied3 = "" } = {}) {
    let [l, h] = paysage ? [16838, 11906] : [11906, 16838],
      R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
      doc =
        P +
        `<w:document ${W} xmlns:r="${R}"><w:body>${corps.join("")}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="${l}" w:h="${h}"${paysage ? ' w:orient="landscape"' : ""}/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`,
      f = {
        "[Content_Types].xml":
          P +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
        "_rels/.rels":
          P +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
        "word/_rels/document.xml.rels":
          P +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="${R}/footer" Target="footer1.xml"/></Relationships>`,
        "word/document.xml": doc,
        "word/styles.xml": STYLES,
        "word/numbering.xml": NUM,
        "word/footer1.xml":
          P +
          `<w:ftr ${W}><w:p><w:pPr><w:pStyle w:val="Cellule"/></w:pPr>${run(pied3 + "   Page ", { couleur: "51656D", taille: 16 })}<w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`,
        "docProps/core.xml":
          P +
          `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x2(nom)}</dc:title><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:modified></cp:coreProperties>`,
      };
    return zipSync(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, strToU8(v)])), { level: 6 });
  }
  var jour = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
    champ = (v) => v || "................................";
  function bordereauWord(valides2, { racine, service, redacteur, archives = {}, version, maintenant = Date.now() }) {
    let L3 = lignesBordereau(valides2),
      o = L3.reduce((s, l) => s + l.octets, 0),
      n = L3.reduce((s, l) => s + l.n, 0);
    return word(
      [
        titre("Projet de bordereau d’élimination d’archives publiques"),
        para([
          { t: "Document préparatoire, sans valeur tant qu’il n’est pas visé. ", gras: !0 },
          "Aucun fichier ne peut être supprimé avant le retour du visa." +
            (archives.bordereau ? " Le bordereau officiel est à demander ou à télécharger auprès de : " + archives.nom + "." : ""),
        ]),
        tableau(
          [
            ["Renseignement", 3600],
            ["Réponse", 10900],
          ],
          [
            ["Service ou organisme producteur", champ(service)],
            ["Rédacteur (fonction)", champ(redacteur)],
            ["Date du projet", jour(maintenant)],
            ["Emplacement des fichiers", "Dossier « " + racine + " »"],
            ["Support", "Fichiers numériques"],
            ["Ensemble proposé", n + (n > 1 ? " fichiers" : " fichier") + ", " + volume(o)],
          ],
        ),
        inter("Documents proposés à l’élimination"),
        tableau(
          [
            ["N°", 600],
            ["Service ou rubrique", 2500],
            ["Typologie des documents", 3500],
            ["Dates extrêmes", 1500],
            ["Nombre", 1e3, "droite"],
            ["Volume", 1200, "droite"],
            ["Durée de conservation", 1700],
            ["Texte de référence", 2500],
          ],
          L3.map((l, i2) => [
            i2 + 1,
            l.service,
            l.type.nom +
              (l.type.note
                ? `
` + l.type.note
                : ""),
            l.de === l.a ? l.de : l.de + " – " + l.a,
            l.n,
            volume(l.octets),
            l.type.ans + (l.type.ans > 1 ? " ans" : " an"),
            reference(l.type),
          ]),
        ),
        para("La liste complète des fichiers est jointe (fichier Excel)."),
        inter("Signatures"),
        tableau(
          [
            ["Pour le service producteur", 7250],
            ["Visa de la direction des Archives départementales", 7250],
          ],
          [
            [
              `Date :
Nom et fonction :
Signature :

`,
              `Date :
Observations :
Signature :

`,
            ],
          ],
        ),
        inter("Textes appliqués"),
        ...[...new Set(["L2112", "R21214", ...L3.map((l) => l.type.texte)])].map((k) => puce(TEXTES[k].nom)),
      ],
      {
        paysage: !0,
        nom: "Projet de bordereau d’élimination",
        pied: "Préparé avec Dossiers au clair " + version + " le " + new Date(maintenant).toLocaleDateString("fr-FR") + ", à vérifier par le service.",
      },
    );
  }
  function courrielArchives(valides2, { racine, service, redacteur }) {
    let L3 = lignesBordereau(valides2),
      n = valides2.length,
      o = valides2.reduce((s, f) => s + (f.o || 0), 0),
      de = Math.min(...L3.map((l) => l.de)),
      a = Math.max(...L3.map((l) => l.a));
    return (
      "Objet : projet d’élimination de fichiers numériques, dossier « " +
      racine +
      ` »

Bonjour,

Nous rangeons le dossier partagé « ` +
      racine +
      " »" +
      (service ? " du service " + service : "") +
      ` et souhaitons votre avis avant toute suppression.

Le projet de bordereau joint porte sur ` +
      n +
      (n > 1 ? " fichiers" : " fichier") +
      " (" +
      volume(o) +
      "), datés de " +
      (de === a ? de : de + " à " + a) +
      " : " +
      [...new Set(L3.map((l) => l.type.nom.charAt(0).toLowerCase() + l.type.nom.slice(1)))].slice(0, 6).join(", ") +
      `.

Pourriez-vous nous dire :
- si ces éliminations vous paraissent possibles ;
- si certaines pièces sont à conserver ou à vous verser ;
- combien d’exemplaires signés du bordereau vous envoyer ?

Aucun fichier ne sera supprimé avant votre visa.

Avec nos remerciements,
` +
      (redacteur || "[Fonction, service]")
    );
  }
  function reglesWord({ racine, rubriques, constats: constats3, referent, version, statut = "public", maintenant = Date.now() }) {
    return word(
      [
        titre("Les règles du dossier « " + racine + " »"),
        para("Pour que chacun retrouve vite la bonne information, et que l’ordre dure."),
        inter("Où ranger"),
        ...(rubriques.length
          ? [para("Les rubriques du dossier. Aucune nouvelle rubrique sans l’accord du référent."), ...rubriques.slice(0, 14).map((r) => puce(r))]
          : [puce("Une rubrique par grand sujet, puis un sous-dossier par dossier suivi.")]),
        puce("Classer par mission, jamais par nom de personne ni par organigramme."),
        puce("Pas de dossier « Divers » ni « À trier »."),
        inter("Comment nommer"),
        para([{ t: "AAAA-MM-JJ - Objet - V1", gras: !0 }, "   Exemple : 2026-12-29 - Compte rendu réunion accueil - V1.docx"]),
        puce("V0.1, V0.2 pour les versions de travail ; V1 pour la version validée."),
        puce("Une seule version validée dans le dossier. Les versions de travail sont supprimées à la validation."),
        puce("Ni nom d’usager ni donnée personnelle dans un nom de fichier."),
        inter("Quoi garder, combien de temps"),
        puce(
          statut === "public"
            ? "Chaque type de document a une durée de conservation fixée avec les Archives. En cas de doute, demander avant de supprimer."
            : "Chaque type de document a une durée de conservation, souvent fixée par la loi. En cas de doute, demander avant de supprimer.",
        ),
        puce("Doubles et brouillons : à supprimer au fil de l’eau."),
        ...(constats3.length ? [inter("À corriger en premier dans ce dossier"), ...constats3.slice(0, 5).map((c) => puce(c))] : []),
        inter("Qui s’en occupe"),
        para(["Référent du dossier : ", { t: champ(referent), gras: !0 }]),
        puce("Une demi-journée de rangement par an, en équipe, après avoir prévenu l’informatique pour la sauvegarde."),
        puce("Une lecture du dossier avec l’outil après chaque grand changement."),
      ],
      { nom: "Règles du dossier", pied: "Préparé avec Dossiers au clair " + version + " le " + new Date(maintenant).toLocaleDateString("fr-FR") + "." },
    );
  }
  var ENT = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    eacute: "é",
    egrave: "è",
    ecirc: "ê",
    agrave: "à",
    acirc: "â",
    ccedil: "ç",
    ocirc: "ô",
    ucirc: "û",
    ugrave: "ù",
    icirc: "î",
    iuml: "ï",
    euml: "ë",
    rsquo: "’",
    lsquo: "‘",
    laquo: "«",
    raquo: "»",
    ndash: "–",
    mdash: "—",
    hellip: "…",
    euro: "€",
    deg: "°",
    oelig: "œ",
    bull: "•",
    Eacute: "É",
    Agrave: "À",
  };
  function entites(t) {
    return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (tout, e) => {
      if (e[0] !== "#") return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : tout;
      let n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n > 0 && n < 1114112 ? String.fromCodePoint(n) : "";
    });
  }
  function parcourir(xml, { ouvre, ferme, texte }) {
    let n = xml.length,
      i2 = 0;
    for (; i2 < n;) {
      let d = xml.indexOf("<", i2);
      if ((d !== i2 && texte && texte(entites(xml.slice(i2, d < 0 ? n : d))), d < 0)) return;
      if (xml.startsWith("<\!--", d)) {
        let f2 = xml.indexOf("-->", d + 4);
        if (f2 < 0) return;
        i2 = f2 + 3;
        continue;
      }
      if (xml.startsWith("<![CDATA[", d)) {
        let f2 = xml.indexOf("]]>", d + 9);
        if (f2 < 0) return;
        (texte && texte(xml.slice(d + 9, f2)), (i2 = f2 + 3));
        continue;
      }
      let f = d + 1,
        guillemet = 0;
      for (; f < n; f++) {
        let c = xml.charCodeAt(f);
        if (guillemet) c === guillemet && (guillemet = 0);
        else if (c === 34 || c === 39) guillemet = c;
        else if (c === 62) break;
      }
      if (f >= n) return;
      i2 = f + 1;
      let premier = xml[d + 1];
      if (premier === "?" || premier === "!") continue;
      let m = /^(\/?)(?:[\w.\-]{1,80}:)?([\w.\-]{1,120})/.exec(xml.slice(d + 1, Math.min(f, d + 210)));
      if (!m) continue;
      if (m[1]) {
        ferme && ferme(m[2]);
        continue;
      }
      let vide = xml[f - 1] === "/";
      (ouvre && ouvre(m[2], xml.slice(d + 1 + m[0].length, vide ? f - 1 : f), vide), vide && ferme && ferme(m[2]));
    }
  }
  function attribut(attributs, nom) {
    let m = new RegExp("(?:^|\\s)(?:[\\w.\\-]+:)?" + nom + `\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(attributs);
    return m ? entites(m[1] !== void 0 ? m[1] : m[2]) : "";
  }
  var Jour = class {
      constructor(t) {
        this.t = t;
      }
    },
    Faute = class {
      constructor(e) {
        this.e = e;
      }
    },
    FAUTE = /^#(REF!|N\/A|VALUE!|VALEUR!|DIV\/0!|NAME\?|NOM\?|NULL!|NUL!|NUM!|NOMBRE!|SPILL!|CALC!)$/i,
    deSerie = (n, base2 = 25569) => new Jour(Math.round((n - base2) * 864e5)),
    estDateFormat = (f) => /[dj].*[my]|[my].*[dja]/i.test(String(f || "").replace(/"[^"]*"|\[[^\]]*\]/g, ""));
  function lettre(i2) {
    let s = "";
    for (let n = i2 + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
    return s;
  }
  function rangColonne(l) {
    let n = 0;
    for (let i2 = 0; i2 < l.length; i2++) n = n * 26 + l.charCodeAt(i2) - 64;
    return n - 1;
  }
  var MAX_DEPLIE = 25e7,
    Illisible = class extends Error {
      constructor(etat, message) {
        (super(message), (this.etat = etat));
      }
    },
    utf8 = (o) => new TextDecoder("utf-8").decode(o),
    cp1252 = (o) => new TextDecoder("windows-1252").decode(o),
    utf16 = (o) => new TextDecoder("utf-16le").decode(o);
  function texteSimple(o) {
    if (o[0] === 255 && o[1] === 254) return utf16(o.subarray(2));
    try {
      return new TextDecoder("utf-8", { fatal: !0 }).decode(o).replace(/^\ufeff/, "");
    } catch {
      return cp1252(o);
    }
  }
  function archive(octets, voulu) {
    let total2 = 0;
    return unzipSync(octets, {
      filter: (f) => {
        if (!voulu.test(f.name)) return !1;
        if (!f.originalSize && f.size > 8) throw new Illisible("erreur", "Archive incohérente");
        if (((total2 += f.originalSize || 0), total2 > MAX_DEPLIE)) throw new Illisible("gros", "Archive trop volumineuse");
        return !0;
      },
    });
  }
  var ajouter = (b, genre, t) => {
      let p = propre(t);
      p && b.push([genre, p]);
    },
    PUCE = /^\s*(?:[•●▪■◦‣·\-–—*o]|\uf0b7|\uf0a7|\uf0d8|\uf0fc|➢|➔|→)\s+/;
  function ajouterLigne(b, t) {
    let p = propre(t);
    p && (PUCE.test(p) ? b.push(["li", p.replace(PUCE, "")]) : b.push(["p", p]));
  }
  function lireXlsx(octets) {
    let z = archive(octets, /^xl\/(workbook|sharedStrings|styles)\.xml$|^xl\/worksheets\/sheet\d+\.xml$|^xl\/_rels\/workbook\.xml\.rels$/i),
      partages = [],
      s = "",
      dans = !1,
      phon = 0;
    z["xl/sharedStrings.xml"] &&
      parcourir(utf8(z["xl/sharedStrings.xml"]), {
        ouvre: (n, a, v) => {
          n === "si" ? (s = "") : n === "rPh" && !v ? phon++ : n === "t" && (dans = !v);
        },
        ferme: (n) => {
          n === "t" ? (dans = !1) : n === "rPh" ? phon-- : n === "si" && partages.push(s);
        },
        texte: (t) => {
          dans && !phon && (s += t);
        },
      });
    let perso2 = {},
      dates = [],
      xfs = !1;
    z["xl/styles.xml"] &&
      parcourir(utf8(z["xl/styles.xml"]), {
        ouvre: (n, a) => {
          if (n === "numFmt") perso2[attribut(a, "numFmtId")] = attribut(a, "formatCode");
          else if (n === "cellXfs") xfs = !0;
          else if (n === "xf" && xfs) {
            let id = attribut(a, "numFmtId");
            dates.push((+id >= 14 && +id <= 17) || +id == 22 || /[dj].*[my]|[my].*[dja]/i.test((perso2[id] || "").replace(/"[^"]*"|\[[^\]]*\]/g, "")));
          }
        },
        ferme: (n) => {
          n === "cellXfs" && (xfs = !1);
        },
      });
    let liens = {},
      feuilles = [];
    (z["xl/_rels/workbook.xml.rels"] &&
      parcourir(utf8(z["xl/_rels/workbook.xml.rels"]), {
        ouvre: (n, a) => {
          n === "Relationship" && (liens[attribut(a, "Id")] = attribut(a, "Target").replace(/^\/?(xl\/)?/, "xl/"));
        },
      }),
      z["xl/workbook.xml"] &&
        parcourir(utf8(z["xl/workbook.xml"]), {
          ouvre: (n, a) => {
            n === "sheet" && !/hidden/i.test(attribut(a, "state")) && feuilles.push([attribut(a, "name"), liens[(/\br:id\s*=\s*"([^"]+)"/.exec(a) || [])[1]]]);
          },
        }));
    let b = [];
    for (let [nom, chemin] of feuilles) {
      if (!z[chemin]) continue;
      feuilles.length > 1 && ajouter(b, "h", nom);
      let ligne2 = [],
        type = "",
        style = 0,
        v = "",
        lit = !1,
        compte = 0;
      parcourir(utf8(z[chemin]), {
        ouvre(n, a, vide) {
          n === "row"
            ? (ligne2 = [])
            : n === "c"
              ? ((type = attribut(a, "t")), (style = +attribut(a, "s") || 0), (v = ""))
              : (n === "v" || n === "t") && (lit = !vide);
        },
        ferme(n) {
          n === "v" || n === "t"
            ? (lit = !1)
            : n === "c"
              ? (type === "s"
                  ? (v = partages[+v] || "")
                  : (!type || type === "n") &&
                    v &&
                    dates[style] &&
                    +v > 59 &&
                    +v < 8e4 &&
                    (v = new Date(Math.round((+v - 25569) * 864e5)).toLocaleDateString("fr-FR", { timeZone: "UTC" })),
                type === "b" && (v = v === "1" ? "Oui" : "Non"),
                ligne2.push(propre(v)))
              : n === "row" && ligne2.some(Boolean) && compte < 5e3 && (compte++, b.push(["tr", ligne2.join("	").replace(/\t+$/, "")]));
        },
        texte(t) {
          lit && (v += t);
        },
      });
    }
    return { b };
  }
  function lireXls(octets, brut = !1) {
    if (octets[0] === 80 && octets[1] === 75 && !brut) return lireXlsx(octets);
    if (!brut && /<html|<table|<\?xml/i.test(cp1252(octets.subarray(0, 600)))) return lireHtml(texteSimple(octets));
    let flux = ouvrirConteneur(octets),
      source = flux.get("Workbook") || flux.get("Book");
    if (!source) throw new Illisible("erreur", "Classeur non reconnu");
    let w = source(),
      v = new DataView(w.buffer, w.byteOffset, w.byteLength),
      u162 = (p) => v.getUint16(p, !0),
      u32 = (p) => v.getUint32(p, !0),
      blocs = [];
    for (let p = 0; p + 4 <= w.length;) {
      let type = u162(p),
        l = u162(p + 2);
      if (p + 4 + l > w.length) break;
      (blocs.push([type, p + 4, l]), (p += 4 + l));
    }
    if (blocs.some((b3) => b3[0] === 47)) throw new Illisible("protege", "Protégé par un mot de passe");
    if (!blocs.length || u162(blocs[0][1]) !== 1536) throw new Illisible("ancien", "Version d’Excel trop ancienne");
    let partages = [],
      formats = {},
      xf = [],
      feuilles = [],
      chaineCourte = (p, n, large) => (large ? utf16(w.subarray(p, p + 2 * n)) : String.fromCharCode(...w.subarray(p, p + n)));
    blocs.forEach(([type, p, l], i2) => {
      if (type === 133)
        w[p + 4] === 0 && w[p + 5] === 0
          ? feuilles.push([u32(p), chaineCourte(p + 8, w[p + 6], w[p + 7] & 1), w[p + 4] !== 0])
          : brut && w[p + 5] === 0 && feuilles.push([u32(p), chaineCourte(p + 8, w[p + 6], w[p + 7] & 1), !0]);
      else if (type === 1054) formats[u162(p)] = chaineCourte(p + 5, u162(p + 2), w[p + 4] & 1);
      else if (type === 224) xf.push(u162(p + 2));
      else if (type === 252) {
        let m = [[p, l]];
        for (let k = i2 + 1; blocs[k] && blocs[k][0] === 60; k++) m.push([blocs[k][1], blocs[k][2]]);
        let c = 0,
          o = p + 8,
          fin2 = p + l,
          total2 = u32(p + 4),
          suivant = () => (c++, m[c] ? ((o = m[c][0]), (fin2 = o + m[c][1]), !0) : !1);
        for (let n = 0; n < total2 && !(o >= fin2 && !suivant()); n++) {
          let reste = u162(o),
            drap = w[o + 2];
          o += 3;
          let large = drap & 1,
            riche = 0,
            ext = 0,
            t = "";
          for (drap & 8 && ((riche = u162(o)), (o += 2)), drap & 4 && ((ext = u32(o)), (o += 4)); reste > 0;) {
            let ici2 = Math.min(reste, Math.floor((fin2 - o) / (large ? 2 : 1)));
            if (((t += chaineCourte(o, ici2, large)), (o += ici2 * (large ? 2 : 1)), (reste -= ici2), reste > 0)) {
              if (!suivant()) break;
              ((large = w[o] & 1), o++);
            }
          }
          let passe = riche * 4 + ext;
          for (; passe > 0;) {
            let ici2 = Math.min(passe, fin2 - o);
            if (((o += ici2), (passe -= ici2), passe > 0 && !suivant())) break;
          }
          partages.push(t);
        }
      }
    });
    let estDate = (x3) => {
        let id = xf[x3];
        return (id >= 14 && id <= 17) || id === 22 || /[dj].*[my]|[my].*[dja]/i.test((formats[id] || "").replace(/"[^"]*"|\[[^\]]*\]/g, ""));
      },
      nombre = (n, x3) =>
        brut
          ? estDate(x3) && n > 0 && n < 2958466
            ? deSerie(n)
            : n
          : estDate(x3) && n > 59 && n < 8e4
            ? new Date(Math.round((n - 25569) * 864e5)).toLocaleDateString("fr-FR", { timeZone: "UTC" })
            : String(Math.round(n * 1e6) / 1e6).replace(".", ","),
      rk = (r) => {
        let n;
        if (r & 2) n = r >> 2;
        else {
          let t = new DataView(new ArrayBuffer(8));
          (t.setUint32(4, r & 4294967292, !0), (n = t.getFloat64(0, !0)));
        }
        return r & 1 ? n / 100 : n;
      },
      b = [],
      sortie = [],
      ERREURS = { 0: "#NULL!", 7: "#DIV/0!", 15: "#VALUE!", 23: "#REF!", 29: "#NAME?", 36: "#NUM!", 42: "#N/A" };
    for (let [debut, nom, masquee] of feuilles) {
      let lignes = new Map(),
        poser = (r, c, t) => {
          (r > 5e3 && !brut) || (lignes.has(r) || lignes.set(r, []), (lignes.get(r)[c] = brut ? t : propre(t)));
        },
        formule = null,
        formules = 0,
        fusions = 0;
      for (let k = blocs.findIndex((x3) => x3[1] - 4 === debut); k >= 0 && k < blocs.length && blocs[k][0] !== 10; k++) {
        let [type, p] = blocs[k],
          r = u162(p),
          c = u162(p + 2),
          x3 = u162(p + 4);
        if (type === 253) poser(r, c, partages[u32(p + 6)] || "");
        else if (type === 515) poser(r, c, nombre(v.getFloat64(p + 6, !0), x3));
        else if (type === 638) poser(r, c, nombre(rk(v.getInt32(p + 6, !0)), x3));
        else if (type === 189) for (let q = p + 4, j = c; q + 6 <= p + blocs[k][2] - 2; q += 6, j++) poser(r, j, nombre(rk(v.getInt32(q + 2, !0)), u162(q)));
        else
          type === 516
            ? poser(r, c, chaineCourte(p + 9, u162(p + 6), w[p + 8] & 1))
            : brut && type === 229
              ? (fusions += r)
              : brut && type === 517
                ? poser(r, c, w[p + 7] ? new Faute(ERREURS[w[p + 6]] || "#REF!") : w[p + 6] === 1)
                : type === 6
                  ? (formules++,
                    u162(p + 12) === 65535
                      ? ((formule = w[p + 6] === 0 ? [r, c] : null), brut && w[p + 6] === 2 && poser(r, c, new Faute(ERREURS[w[p + 8]] || "#REF!")))
                      : poser(r, c, nombre(v.getFloat64(p + 6, !0), x3)))
                  : type === 519 && formule && (poser(formule[0], formule[1], chaineCourte(p + 3, u162(p), w[p + 2] & 1)), (formule = null));
      }
      if (lignes.size) {
        if (brut) {
          let nos = [...lignes.keys()].sort((x3, y) => x3 - y);
          sortie.push({
            nom,
            masquee,
            formules,
            fusions,
            nos: nos.map((n) => n + 1),
            lignes: nos.map((n) => Array.from(lignes.get(n), (c) => (c === void 0 ? "" : c))),
          });
          continue;
        }
        (feuilles.length > 1 && ajouter(b, "h", nom),
          [...lignes.keys()]
            .sort((x3, y) => x3 - y)
            .forEach((r) => {
              let t = Array.from(lignes.get(r), (c) => c || "");
              t.some(Boolean) && b.push(["tr", t.join("	").replace(/\t+$/, "")]);
            }));
      }
    }
    return brut ? { feuilles: sortie } : { b };
  }
  function ouvrirConteneur(o) {
    let v = new DataView(o.buffer, o.byteOffset, o.byteLength),
      u32 = (p) => v.getUint32(p, !0),
      u162 = (p) => v.getUint16(p, !0);
    if (o.length < 512 || u32(0) !== 3759263696) throw new Illisible("erreur", "Format non reconnu");
    let taille = 1 << u162(30),
      mini = 1 << u162(32),
      seuil = u32(56),
      FIN = 4294967290,
      max2 = Math.ceil(o.length / taille) + 2,
      secteur = (n) => {
        let d = (n + 1) * taille;
        return o.subarray(d, d + taille);
      },
      difat = [];
    for (let i2 = 0; i2 < 109; i2++) difat.push(u32(76 + 4 * i2));
    let suite = u32(68),
      garde = 0;
    for (; suite < FIN && garde++ < max2;) {
      let d = (suite + 1) * taille;
      if (d + taille > o.length) break;
      for (let i2 = 0; i2 < taille / 4 - 1; i2++) difat.push(u32(d + 4 * i2));
      suite = u32(d + taille - 4);
    }
    let fat = [];
    for (let s of difat) {
      if (s >= FIN) continue;
      let d = (s + 1) * taille;
      if (!(d + taille > o.length)) for (let i2 = 0; i2 < taille / 4; i2++) fat.push(u32(d + 4 * i2));
    }
    let chaine = (debut, table2) => {
        let r = [],
          s = debut;
        for (; s < FIN && r.length < table2.length + 1;) (r.push(s), (s = table2[s] === void 0 ? 4294967295 : table2[s]));
        return r;
      },
      coller = (morceaux, longueur) => {
        let n = 0;
        morceaux.forEach((m) => {
          n += m.length;
        });
        let r = new Uint8Array(n),
          p = 0;
        return (
          morceaux.forEach((m) => {
            (r.set(m, p), (p += m.length));
          }),
          longueur === void 0 ? r : r.subarray(0, longueur)
        );
      },
      lire2 = (debut, longueur) => coller(chaine(debut, fat).map(secteur), longueur),
      rep = lire2(u32(48)),
      dv = new DataView(rep.buffer),
      entrees = [];
    for (let p = 0; p + 128 <= rep.length; p += 128) {
      let l = dv.getUint16(p + 64, !0);
      entrees.push({
        nom: l > 2 ? utf16(rep.subarray(p, p + Math.min(64, l) - 2)) : "",
        type: rep[p + 66],
        g: dv.getUint32(p + 68, !0),
        d: dv.getUint32(p + 72, !0),
        enfant: dv.getUint32(p + 76, !0),
        debut: dv.getUint32(p + 116, !0),
        taille: dv.getUint32(p + 120, !0),
      });
    }
    let mfatBrut = lire2(u32(60)),
      mv = new DataView(mfatBrut.buffer, mfatBrut.byteOffset),
      mfat = [];
    for (let i2 = 0; i2 + 4 <= mfatBrut.length; i2 += 4) mfat.push(mv.getUint32(i2, !0));
    let petits = entrees[0] ? lire2(entrees[0].debut) : new Uint8Array(0),
      contenu = (e) =>
        e.taille < seuil
          ? coller(
              chaine(e.debut, mfat).map((s) => petits.subarray(s * mini, (s + 1) * mini)),
              e.taille,
            )
          : lire2(e.debut, e.taille),
      flux = new Map(),
      pas = 0;
    return (
      (function visiter(i2, chemin) {
        if (i2 >= entrees.length || pas++ > 2e4) return;
        let e = entrees[i2];
        (visiter(e.g, chemin),
          visiter(e.d, chemin),
          e.type === 2 ? flux.set(chemin + e.nom, () => contenu(e)) : e.type === 1 && visiter(e.enfant, chemin + e.nom + "/"));
      })(entrees[0] ? entrees[0].enfant : 4294967295, ""),
      flux
    );
  }
  function retirer(html, balise) {
    let bas = html.toLowerCase(),
      s = "",
      i2 = 0;
    for (;;) {
      let d = bas.indexOf("<" + balise, i2);
      for (; d !== -1 && /[a-z0-9]/.test(bas[d + 1 + balise.length] || "");) d = bas.indexOf("<" + balise, d + 1);
      if (d === -1) return s + html.slice(i2);
      s += html.slice(i2, d) + " ";
      let f = bas.indexOf("</" + balise, d);
      if (f === -1) return s;
      let g = bas.indexOf(">", f);
      if (g === -1) return s;
      i2 = g + 1;
    }
  }
  function lireHtml(html) {
    let net = retirer(retirer(retirer(html.slice(0, 2e7), "script"), "style"), "head")
        .replace(
          /<br\b[^<>]*>/gi,
          `
`,
        )
        .replace(
          /<li\b[^<>]*>/gi,
          `
• `,
        )
        .replace(
          /<\/(p|div|tr|h\d|li|table)>/gi,
          `
`,
        )
        .replace(/<\/t[dh]>/gi, " ")
        .replace(/<[^<>]*>/g, ""),
      b = [];
    return (
      entites(net)
        .split(
          `
`,
        )
        .forEach((l) => ajouterLigne(b, l)),
      { b }
    );
  }
  var latin = (o) => new TextDecoder("latin1").decode(o),
    JOUR = 864e5,
    plausible = (t) => (Number.isFinite(t) && t > Date.UTC(1985, 0, 2) && t < Date.now() + 2 * JOUR ? t : 0),
    iso = (s) => {
      let m = /(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s || "");
      return m ? plausible(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0))) : 0;
    };
  function dansArchive(o) {
    let z = unzipSync(o, { filter: (f) => /^(docProps\/core\.xml|meta\.xml)$/i.test(f.name) && (f.originalSize || 0) < 2e6 }),
      x3 = Object.values(z)[0];
    if (!x3) return {};
    let t = new TextDecoder().decode(x3).slice(0, 2e5),
      balise = (n) => iso((new RegExp("<" + n + "[^>]{0,120}>([^<]{4,40})<").exec(t) || [])[1]);
    return { modifie: balise("dcterms:modified") || balise("dc:date"), cree: balise("dcterms:created") || balise("meta:creation-date") };
  }
  function dansConteneur(o) {
    let flux = ouvrirConteneur(o),
      nom = [...flux.keys()].find((k) => /^\W?SummaryInformation$/.test(k));
    if (!nom) return {};
    let s = flux.get(nom)(),
      v = new DataView(s.buffer, s.byteOffset, s.byteLength),
      base2 = v.getUint32(44, !0),
      n = Math.min(60, v.getUint32(base2 + 4, !0)),
      d = {};
    for (let i2 = 0; i2 < n; i2++) {
      let id = v.getUint32(base2 + 8 + i2 * 8, !0),
        p = base2 + v.getUint32(base2 + 12 + i2 * 8, !0);
      if ((id === 12 || id === 13) && v.getUint32(p, !0) === 64) {
        let t = plausible(Number(v.getBigUint64(p + 4, !0) / 10000n) - 116444736e5);
        t && (d[id === 13 ? "modifie" : "cree"] = t);
      }
    }
    return d;
  }
  var pdfDate = (s) => {
    let m = /D:(\d{4})(\d\d)?(\d\d)?(\d\d)?/.exec(s || "");
    return m ? plausible(Date.UTC(+m[1], (m[2] || 1) - 1, +(m[3] || 1), +(m[4] || 12))) : 0;
  };
  function dansPdf(o) {
    let t = o.length > 6e6 ? latin(o.subarray(0, 2e6)) + latin(o.subarray(o.length - 2e6)) : latin(o),
      dernier = (re, f) => {
        let x3 = 0,
          m;
        for (; (m = re.exec(t));) x3 = Math.max(x3, f(m[1]));
        return x3;
      };
    return {
      modifie: dernier(/\/ModDate\s{0,3}\(([^)]{6,30})\)/g, pdfDate) || dernier(/<xmp:ModifyDate>([^<]{8,40})</g, iso),
      cree: dernier(/\/CreationDate\s{0,3}\(([^)]{6,30})\)/g, pdfDate) || dernier(/<xmp:CreateDate>([^<]{8,40})</g, iso),
    };
  }
  function datesInternes(nom, o) {
    try {
      let e = extension(nom);
      if (o[0] === 80 && o[1] === 75) return dansArchive(o);
      if (o[0] === 208 && o[1] === 207) return dansConteneur(o);
      if (e === "pdf") return dansPdf(o);
      if (e === "eml") {
        let m = /^Date:\s*([^\r\n]{8,60})/im.exec(latin(o.subarray(0, 2e4)));
        return { modifie: plausible(m ? Date.parse(m[1]) : NaN) };
      }
    } catch {
      return {};
    }
    return {};
  }
  var MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"],
    sansAccent = (t) =>
      t
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
  function lireDate(t) {
    let m = /\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-]((?:19|20)\d\d)\b/.exec(t);
    return m && +m[2] <= 12 && +m[1] <= 31
      ? plausible(Date.UTC(+m[3], m[2] - 1, +m[1], 12))
      : ((m = /\b(?:(\d{1,2})(?:er)?\s+)?(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)\s+((?:19|20)\d\d)\b/.exec(
          sansAccent(t),
        )),
        m ? plausible(Date.UTC(+m[3], MOIS.indexOf(m[2]), +(m[1] || 1), 12)) : 0);
  }
  var jourFr = (t) => new Date(t).toLocaleDateString("fr-FR");
  function ilYa(t, maintenant = Date.now()) {
    let j = Math.max(0, Math.floor((maintenant - t) / JOUR));
    if (j < 1) return "aujourd’hui";
    if (j < 45) return "il y a " + j + (j > 1 ? " jours" : " jour");
    let m = Math.round(j / 30.44);
    return m < 24 ? "il y a " + m + " mois" : "il y a " + Math.floor(j / 365.25) + " ans";
  }
  function fraicheur(d, maintenant = Date.now(), ans = 3) {
    let nom = d.D ? lireDate(d.D) : 0,
      sources2 = [
        [d.p, "enregistrée dans le document"],
        [d.v, "annoncée dans le texte"],
        [nom, "écrite dans le nom"],
      ].filter((x3) => x3[0]),
      [t, origine2] = sources2.length ? sources2.sort((a, b) => b[0] - a[0])[0] : [d.m || 0, "donnée par Windows"];
    if (!t) return null;
    let age = (maintenant - t) / (365.25 * JOUR),
      niveau = age <= 1 ? "recent" : age <= ans ? "suivi" : age <= 10 ? "relire" : "ancien";
    return {
      t,
      origine: origine2,
      niveau,
      date: jourFr(t),
      depuis: ilYa(t, maintenant),
      mot: { recent: "Récent", suivi: "Moins de " + ans + " ans", relire: "À relire", ancien: "Très ancien" }[niveau],
      copie: sources2.length && d.m && d.m - t > 60 * JOUR ? jourFr(d.m) : "",
    };
  }
  function copieEnMasse(dates) {
    let n = new Map();
    dates.forEach((t) => {
      if (t) {
        let j2 = Math.floor(t / JOUR);
        n.set(j2, (n.get(j2) || 0) + 1);
      }
    });
    let [j, k] = [...n.entries()].sort((a, b) => b[1] - a[1])[0] || [0, 0];
    return k >= 20 && k / dates.length >= 0.4 ? { jour: jourFr(j * JOUR + JOUR / 2), part: Math.round((100 * k) / dates.length) } : null;
  }
  var ANCIENS = /^(doc|dot|xls|xlt|ppt|pps|pub|mdb|wps|wpd|sxw|sxc|pst|zip|rar|7z)$/,
    AN = 365.25 * 864e5,
    LONG = 200,
    PROFOND = 5;
  function auditer(l, { maintenant = Date.now(), ans = 3 } = {}) {
    l = l.filter((f) => f.genre !== "logiciel");
    let n = l.length,
      vrais = l.filter((f) => f.genre !== "technique"),
      b = Math.max(1, vrais.length),
      part = (x3) => Math.round(100 * (1 - x3 / b)),
      age = (f) => (f.t ? (maintenant - f.t) / AN : 0),
      o = (x3) => x3.reduce((s, f) => s + (f.o || 0), 0),
      copies = l.filter((f) => f.genre === "copie"),
      versions = l.filter((f) => f.genre === "version" || f.genre === "versionc"),
      techniques = l.filter((f) => f.genre === "technique"),
      vieux = vrais.filter((f) => age(f) > ans),
      echus = vrais.filter((f) => /^(visa|trier|verser)$/.test(f.quoi)),
      flous = vrais.filter((f) => nomPeuClair(f.n)),
      places = vrais.filter((f) => !f.dossiers.length || f.dossiers.length > PROFOND || f.dossiers.some(dossierVague)),
      formats = vrais.filter((f) => ANCIENS.test(f.e)),
      longs = vrais.filter((f) => f.c.length > LONG),
      sensibles2 = vrais.filter((f) => f.sensible),
      ext = new Map();
    vrais.forEach((f) => {
      let k = f.e || "sans extension",
        x3 = ext.get(k) || { n: 0, o: 0 };
      (x3.n++, (x3.o += f.o || 0), ext.set(k, x3));
    });
    let mesures = [
        {
          cle: "unicite",
          nom: "Unicité",
          valeur: part(copies.length + versions.length),
          dit: "fichiers sans copie ni version dépassée",
          defaut: copies.length + versions.length,
          faire: "Garder un seul exemplaire, dans sa version validée.",
        },
        {
          cle: "fraicheur",
          nom: "Fraîcheur",
          valeur: part(vieux.length),
          dit: "fichiers mis à jour depuis moins de " + ans + " ans",
          defaut: vieux.length,
          faire: "Relire les règles et les modèles anciens ; laisser vieillir les pièces qui se conservent.",
        },
        {
          cle: "durees",
          nom: "Durées de conservation",
          valeur: part(echus.length),
          dit: "fichiers dont la durée n’est pas dépassée",
          defaut: echus.length,
          faire: "Proposer au visa, au tri ou au versement ce qui est arrivé à échéance.",
        },
        {
          cle: "noms",
          nom: "Clarté des noms",
          valeur: part(flous.length),
          dit: "fichiers dont le nom dit le contenu",
          defaut: flous.length,
          faire: "Renommer : date, objet, version.",
        },
        {
          cle: "classement",
          nom: "Classement",
          valeur: part(places.length),
          dit: "fichiers rangés dans un dossier au nom clair",
          defaut: places.length,
          faire: "Vider la racine et les dossiers « Divers » ; limiter à " + PROFOND + " niveaux.",
        },
        {
          cle: "formats",
          nom: "Formats durables",
          valeur: part(formats.length),
          dit: "fichiers dans un format encore bien lu",
          defaut: formats.length,
          faire: "Enregistrer en format actuel ce qui se conserve.",
        },
      ],
      masse = copieEnMasse(l.map((f) => f.m)),
      incertain = !!masse && vrais.filter((f) => f.p).length < b * 0.5;
    incertain &&
      mesures
        .filter((m) => /^(fraicheur|durees)$/.test(m.cle))
        .forEach((m) => {
          m.incertain = !0;
        });
    let tranches = [
        ["Moins d’un an", (f) => age(f) <= 1],
        ["De 1 à 3 ans", (f) => age(f) > 1 && age(f) <= 3],
        ["De 3 à 10 ans", (f) => age(f) > 3 && age(f) <= 10],
        ["Plus de 10 ans", (f) => age(f) > 10],
      ].map(([nom, t]) => {
        let x3 = vrais.filter(t);
        return { nom, n: x3.length, o: o(x3) };
      }),
      rub = new Map();
    l.forEach((f) => {
      let k = f.dossiers[0] || "";
      (rub.has(k) || rub.set(k, []), rub.get(k).push(f));
    });
    let rubriques = [...rub.entries()]
      .map(([k, x3]) => ({
        nom: k ? decouperDossier(k).nom : "À la racine",
        n: x3.length,
        o: o(x3),
        copies: x3.filter((f) => /^(copie|version|versionc)$/.test(f.genre)).length,
        echus: x3.filter((f) => /^(visa|trier|verser)$/.test(f.quoi)).length,
        decider: x3.filter((f) => f.quoi === "decider").length,
        date: x3.reduce((m, f) => Math.max(m, f.t || 0), 0),
      }))
      .sort((a, b3) => b3.o - a.o);
    return {
      n,
      o: o(l),
      mesures,
      tranches,
      rubriques,
      formats: [...ext.entries()].map(([e, x3]) => ({ e, ...x3 })).sort((a, b3) => b3.n - a.n),
      copies: { n: copies.length, o: o(copies) },
      versions: { n: versions.length, o: o(versions) },
      techniques: { n: techniques.length, o: o(techniques) },
      sensibles: sensibles2.length,
      longs: longs.length,
      profond: l.reduce((m, f) => Math.max(m, f.dossiers.length), 0),
      masse,
      incertain,
      par: Object.fromEntries(
        Object.keys(QUOI).map((q) => {
          let x3 = l.filter((f) => f.quoi === q);
          return [q, { n: x3.length, o: o(x3) }];
        }),
      ),
      internes: vrais.filter((f) => f.p).length,
      vrais: vrais.length,
    };
  }
  function pretPourIA(A) {
    let m = (k) => A.mesures.find((x3) => x3.cle === k),
      n = (x3, un, des) => x3.toLocaleString("fr-FR") + " " + (x3 > 1 ? des : un);
    return [
      [
        "Une seule version de chaque document",
        !m("unicite").defaut,
        n(m("unicite").defaut, "copie ou version dépassée", "copies ou versions dépassées") + " : l’IA peut répondre avec la mauvaise.",
      ],
      [
        "Aucune pièce personnelle à portée",
        !A.sensibles,
        n(A.sensibles, "pièce évoquée par son nom", "pièces évoquées par leur nom") + ". Le contenu reste à contrôler.",
      ],
      [
        "Rien de périmé au milieu du reste",
        m("durees").defaut === 0 && !A.incertain,
        A.incertain
          ? "Dates non fiables : beaucoup de fichiers portent la date d’une copie. Lire le dossier lui-même pour avoir les dates des documents."
          : n(m("durees").defaut, "fichier", "fichiers") + " dont la durée de conservation est dépassée.",
      ],
      ["Des noms qui disent le contenu", m("noms").valeur >= 95, n(m("noms").defaut, "nom trop vague.", "noms trop vagues.")],
      ["Un classement par sujet", m("classement").valeur >= 95, n(m("classement").defaut, "fichier mal rangé.", "fichiers mal rangés.")],
      ["Des formats lisibles", m("formats").valeur >= 95, n(m("formats").defaut, "fichier", "fichiers") + " dans un format ancien."],
    ].map(([nom, ok, reste]) => ({ nom, ok, reste: ok ? "" : reste }));
  }
  var F = (n, un = "fichier", des = "fichiers") => n.toLocaleString("fr-FR") + " " + (n > 1 ? des : un),
    barre = (v) => "■".repeat(Math.round(v / 10)) + "□".repeat(10 - Math.round(v / 10));
  function phraseAudit(A) {
    let faible = A.mesures
        .filter((m) => m.cle !== "fraicheur" && !m.incertain)
        .sort((a, b) => a.valeur - b.valeur)
        .slice(0, 2),
      libere = A.par.libre.o + A.par.visa.o;
    return (
      (faible[0].valeur === 100 ? "Aucun défaut repéré" : "Le point le plus fragile est « " + faible[0].nom.toLowerCase() + " » (" + faible[0].valeur + " %)") +
      (faible[1].valeur < 90 ? ", suivi de « " + faible[1].nom.toLowerCase() + " » (" + faible[1].valeur + " %)" : "") +
      ". " +
      (libere
        ? volume(libere) + " pourraient être libérés, soit " + Math.round((100 * libere) / Math.max(1, A.o)) + " % du poids du dossier."
        : "Il n’y a presque rien à libérer.") +
      (A.incertain
        ? " La fraîcheur n’est pas mesurable : les dates viennent d’une copie de serveur."
        : " " + A.mesures[1].valeur + " % des fichiers ont été mis à jour depuis moins de trois ans.")
    );
  }
  function rapportWord(A, { racine, service, redacteur, statut, complet, version, maintenant = Date.now() }) {
    let P2 = A.par,
      jour5 = new Date(maintenant).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
      etapes = [
        P2.libre.n && [
          "Supprimer copies, versions dépassées et fichiers techniques",
          F(P2.libre.n) + ", " + volume(P2.libre.o),
          "Le service, après une sauvegarde",
        ],
        A.sensibles && ["Sortir les pièces personnelles du dossier partagé", F(A.sensibles), "Le service, avec le délégué à la protection des données"],
        statut === "public" &&
          P2.visa.n && ["Demander le visa des Archives, puis supprimer", F(P2.visa.n) + ", " + volume(P2.visa.o), "Le service, puis les Archives"],
        statut === "public" && P2.trier.n + P2.verser.n && ["Trier et verser avec les Archives", F(P2.trier.n + P2.verser.n), "Les Archives et le service"],
        P2.decider.n && ["Trancher ce qui n’est pas reconnu", F(P2.decider.n), "Le référent du dossier"],
        A.mesures[3].defaut + A.mesures[4].defaut && [
          "Renommer et reclasser",
          F(A.mesures[3].defaut) + " à renommer, " + A.mesures[4].defaut.toLocaleString("fr-FR") + " à reclasser",
          "Le service",
        ],
        ["Adopter les règles du dossier et désigner un référent", "Une page", "La direction du service"],
        ["Relire le dossier avec l’outil", "Une fois par an", "Le référent"],
      ].filter(Boolean);
    return word(
      [
        titre("État du dossier « " + racine + " »"),
        para((service ? service + " · " : "") + jour5 + (redacteur ? " · " + redacteur : "")),
        inter("En bref"),
        para([{ t: F(A.n) + ", " + volume(A.o) + ". ", gras: !0 }, phraseAudit(A)]),
        ...(complet ? [] : [para({ t: "Lecture arrêtée avant la fin : les copies et les dates internes sont incomplètes.", gras: !0 })]),
        inter("Six mesures de qualité"),
        para("Chaque pourcentage est la part des fichiers sans défaut. 100 % : rien à signaler."),
        tableau(
          [
            ["Mesure", 1650],
            ["Part", 750, "droite"],
            ["", 1400],
            ["Ce que cela veut dire", 2300],
            ["À revoir", 900, "droite"],
            ["Que faire", 2740],
          ],
          A.mesures.map((m) => [
            m.nom,
            m.incertain ? "n. m." : m.valeur + " %",
            m.incertain ? "Dates non fiables" : barre(m.valeur),
            m.dit.charAt(0).toUpperCase() + m.dit.slice(1),
            m.defaut.toLocaleString("fr-FR"),
            m.faire,
          ]),
        ),
        inter("Ce qu’il faut en faire"),
        tableau(
          [
            ["Décision proposée", 4700],
            ["Fichiers", 1500, "droite"],
            ["Poids", 1500, "droite"],
            ["Part du poids", 2040, "droite"],
          ],
          Object.keys(QUOI)
            .filter((q) => P2[q].n)
            .map((q) => [QUOI[q].nom, P2[q].n.toLocaleString("fr-FR"), volume(P2[q].o), Math.round((100 * P2[q].o) / Math.max(1, A.o)) + " %"]),
        ),
        inter("Rubrique par rubrique"),
        tableau(
          [
            ["Rubrique", 2740],
            ["Fichiers", 1e3, "droite"],
            ["Poids", 1200, "droite"],
            ["Copies et versions", 1200, "droite"],
            ["Durée dépassée", 1150, "droite"],
            ["À décider", 1050, "droite"],
            ["Dernière mise à jour", 1400],
          ],
          A.rubriques
            .slice(0, 30)
            .map((r) => [
              r.nom,
              r.n.toLocaleString("fr-FR"),
              volume(r.o),
              r.copies || "",
              r.echus || "",
              r.decider || "",
              r.date ? new Date(r.date).toLocaleDateString("fr-FR") : "",
            ]),
        ),
        inter("Fraîcheur"),
        tableau(
          [
            ["Dernière mise à jour", 4700],
            ["Fichiers", 2500, "droite"],
            ["Poids", 2540, "droite"],
          ],
          A.tranches.map((t) => [t.nom, t.n.toLocaleString("fr-FR"), volume(t.o)]),
        ),
        ...(A.masse
          ? [
              para(
                A.masse.part +
                  " % des fichiers portent la même date Windows, le " +
                  A.masse.jour +
                  " : sans doute une copie de serveur. La date enregistrée dans le document a été préférée quand elle existe (" +
                  F(A.internes) +
                  ").",
              ),
            ]
          : []),
        inter("Autres constats"),
        puce(
          "Formats les plus présents : " +
            A.formats
              .slice(0, 6)
              .map((f) => f.e + " (" + f.n.toLocaleString("fr-FR") + ")")
              .join(", ") +
            ".",
        ),
        puce("Profondeur maximale : " + F(A.profond, "niveau", "niveaux") + " de sous-dossiers."),
        ...(A.longs ? [puce(F(A.longs) + " avec un emplacement très long, que Windows peut refuser d’ouvrir.")] : []),
        ...(A.sensibles ? [puce(F(A.sensibles) + " dont le nom évoque une pièce personnelle (CV, RIB, bulletin de paie, certificat).")] : []),
        ...(voletIA() ? [
        inter("Avant de confier ce dossier à une IA"),
        para(
          "Une IA qui agit seule amplifie les défauts d’un dossier. Ces conditions sont nécessaires ; elles ne suffisent pas : il faut aussi vérifier les droits d’accès, l’outil et l’accord du délégué à la protection des données.",
        ),
        tableau(
          [
            ["Condition", 3600],
            ["État", 1100],
            ["Ce qu’il reste à faire", 5040],
          ],
          pretPourIA(A).map((c) => [c.nom, c.ok ? "Rempli" : "À faire", c.reste]),
        ),
        ] : []),
        inter("Plan d’action"),
        tableau(
          [
            ["Ordre", 800],
            ["Action", 4400],
            ["Ampleur", 2300],
            ["Qui", 2240],
          ],
          etapes.map((e, i2) => [i2 + 1, ...e]),
        ),
        inter("Comment c’est calculé, et ce que cela ne dit pas"),
        puce("Copies : contenu strictement identique. Versions : même nom, à la mention de version près."),
        puce("Durées : textes officiels des Archives de France, appliqués au type de document reconnu par son nom ou son dossier."),
        puce("Classement : un fichier est mal rangé s’il est à la racine, dans un dossier « Divers » ou au-delà de " + PROFOND + " niveaux."),
        puce("Fraîcheur : un fichier ancien n’est pas forcément un défaut, beaucoup de pièces doivent être conservées."),
        puce(
          "Cette lecture porte sur les fichiers d’un dossier. Elle n’examine ni les logiciels métier, ni les bases de données, ni les droits d’accès, ni les pratiques des équipes, et n’a pas lu le sens des documents.",
        ),
      ],
      {
        nom: "État du dossier",
        pied:
          "Préparé avec Dossiers au clair " +
          version +
          " le " +
          new Date(maintenant).toLocaleDateString("fr-FR") +
          ", sur le poste, par des règles et des comptages.",
      },
    );
  }
  var LISIBLES = /^(docx?|docm|dotx?|xlsx?|xlsm|pptx?|od[tsp]|pdf|eml)$/,
    MAX_DATE = 25e6,
    MAX_COPIE = 3e8,
    LOT = 40,
    WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    VALIDER = {
      libre: "À supprimer",
      visa: "À mettre au bordereau",
      trier: "À trier avec les Archives",
      verser: "À proposer aux Archives",
      decider: "À demander aux Archives",
    },
    S = null,
    X = null,
    jour2 = (t) => (t ? new Date(t).toLocaleDateString("fr-FR") : ""),
    fichiersN = (n) => X.pluriel(n, "fichier", "fichiers");
  function arreter() {
    S && (S.lecture = null);
  }
  async function empreinte(f) {
    let o = await f.arrayBuffer();
    if (globalThis.crypto && crypto.subtle)
      return [[...new Uint8Array(await crypto.subtle.digest("SHA-256", o))].map((b3) => b3.toString(16).padStart(2, "0")).join(""), o];
    let a = 2166136261,
      b = 2654435769;
    for (let x3 of new Uint8Array(o)) ((a = Math.imul(a ^ x3, 16777619)), (b = Math.imul(b + x3, 2246822507) ^ (b >>> 13)));
    return ["x" + (a >>> 0) + "-" + (b >>> 0) + "-" + o.byteLength, o];
  }
  function ouvrirMenage(racine, liste2, outils2, releve = null, lus = null) {
    let avant = S && S.racine === racine ? S : null;
    (arreter(),
      (X = outils2),
      (S = {
        racine,
        liste: liste2,
        releve,
        fichiers: lus || (releve ? releve.fichiers : liste2.map(([c, f]) => ({ c, o: f.size, m: f.lastModified || 0, p: 0, h: "" }))),
        statut: avant ? avant.statut : "public",
        gel: avant ? avant.gel : !1,
        choix: avant ? avant.choix : new Map(),
        valides: avant ? avant.valides : [],
        chemin: "",
        mesure: "o",
        filtre: "",
        ouverts: new Set(),
        montres: new Map(),
        lecture: null,
        etat: "",
        champs: avant ? avant.champs : {},
      }),
      recalculer(),
      afficher(),
      releve || lus ? ((S.complet = !0), prevenir()) : fond());
  }
  var prevenir = () => {
    X.suivre && X.suivre({ A: S.audit, racine: S.racine, releve: S.releve });
  };
  function recalculer() {
    ((S.l = analyser(S.fichiers, { statut: S.statut, gel: S.gel, probable: !!S.releve })),
      (S.parChemin = new Map(S.l.map((f) => [f.c, f]))),
      (S.g = groupes(S.l)),
      (S.arbre = arbre(S.l)),
      (S.audit = auditer(S.l)),
      prevenir());
    for (let [c, v] of S.choix) {
      let f = S.parChemin.get(c);
      f && v !== "non" && v !== f.quoi && S.choix.delete(c);
    }
  }
  var valides = (q) => S.l.filter((f) => S.choix.get(f.c) === f.quoi && (!q || f.quoi === q));
  async function fond() {
    let jeton = {};
    S.lecture = jeton;
    let T2 = new Map();
    S.fichiers.forEach((f, i2) => {
      f.o > 0 && f.o <= MAX_COPIE && (T2.has(f.o) || T2.set(f.o, []), T2.get(f.o).push(i2));
    });
    let jumeaux = new Set([...T2.values()].filter((g) => g.length > 1).flat()),
      utile = (i2) => (S.l[i2].quoi !== "garder" ? 0 : 1),
      autres = S.fichiers
        .map((f, i2) => i2)
        .filter((i2) => !jumeaux.has(i2) && LISIBLES.test(extension(S.fichiers[i2].c)) && S.fichiers[i2].o <= MAX_DATE)
        .sort((a, b) => utile(a) - utile(b)),
      file = [...jumeaux, ...autres],
      dernier = 0,
      rates = 0;
    for (let k = 0; k < file.length; k++) {
      if (S.lecture !== jeton) return;
      let i2 = file[k],
        x3 = S.fichiers[i2],
        f = S.liste[i2][1];
      performance.now() - dernier > 250 &&
        (dire(
          "Comparaison des copies et lecture des dates : " + (k + 1) + " sur " + file.length + ". Les propositions sont déjà utilisables.",
          k / file.length,
        ),
        await new Promise((r) => setTimeout(r, 0)),
        (dernier = performance.now()));
      try {
        let o;
        if ((jumeaux.has(i2) ? ([x3.h, o] = await empreinte(f)) : (o = await f.arrayBuffer()), S.lecture !== jeton)) return;
        LISIBLES.test(extension(x3.c)) && x3.o <= MAX_DATE && (x3.p = datesInternes(x3.c, new Uint8Array(o)).modifie || 0);
      } catch {
        rates++;
      }
      k + 1 === jumeaux.size && (recalculer(), rafraichir());
    }
    S.lecture === jeton &&
      ((S.lecture = null),
      (S.complet = !0),
      recalculer(),
      dire(rates ? fichiersN(rates) + " inaccessible" + (rates > 1 ? "s" : "") + " pendant la lecture : leurs copies n’ont pas été comparées." : "", 1),
      rafraichir());
  }
  var $2 = (id) => document.getElementById(id);
  function dire(t, part) {
    S.etat = t;
    let p = $2("menage-etat");
    p &&
      ((p.hidden = !t),
      (p.querySelector("span").textContent = t),
      (p.querySelector(".jauge span").style.width = Math.round(100 * (part || 0)) + "%"),
      (p.querySelector("button").hidden = !S.lecture));
  }
  function afficher() {
    (X.page(
      el(
        "div",
        { classe: "menage" },
        el(
          "div",
          { classe: "feuille large" },
          X.retour ? X.bouton("lien", X.dit || "Revenir à la direction", X.retour, "maison") : null,
          el("h2", { tabindex: "-1", texte: "Les fichiers de « " + S.racine + " »" }),
          el("p", { texte: "Des propositions, jamais d’action : l’outil ne supprime, ne déplace et ne renomme aucun fichier." }),
          el(
            "div",
            { classe: "reglages-menage" },
            segments2(
              "Ces fichiers appartiennent à",
              [
                ["public", "Un service public"],
                ["prive", "Une association, une entreprise"],
              ],
              S.statut,
              (v) => {
                ((S.statut = v), S.choix.clear(), recalculer(), rafraichir());
              },
            ),
            el(
              "label",
              { classe: "accord" },
              coche("gel", S.gel, (v) => {
                ((S.gel = v), recalculer(), rafraichir());
              }),
              el("span", { texte: "Un contentieux, un contrôle ou un audit est en cours : suspendre les éliminations" }),
            ),
          ),
          el(
            "div",
            { classe: "fond", id: "menage-etat", role: "status", hidden: !0 },
            el("span"),
            el("div", { classe: "jauge", "aria-hidden": "true" }, el("span")),
            X.bouton("lien", "Arrêter là", () => {
              ((S.lecture = null), dire("", 0), recalculer(), rafraichir());
            }),
          ),
          el("div", { id: "menage-corps" }),
        ),
      ),
    ),
      rafraichir());
  }
  var segments2 = (t, l, v, action) =>
      el(
        "div",
        { classe: "choix", role: "group", "aria-label": t },
        el("p", { texte: t }),
        el(
          "div",
          { classe: "segments" },
          l.map(([k, n]) =>
            el(
              "button",
              {
                type: "button",
                classe: "segment",
                "aria-pressed": String(k === v),
                surclick: (e) => {
                  ([...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))), action(k));
                },
              },
              n,
            ),
          ),
        ),
      ),
    coche = (id, v, action) => {
      let k = el("input", { type: "checkbox", id: "menage-" + id });
      return ((k.checked = v), k.addEventListener("change", () => action(k.checked)), k);
    };
  function rafraichir() {
    let c = $2("menage-corps");
    if (!c) return;
    let y = window.scrollY,
      actif = document.activeElement && document.activeElement.id;
    (c.replaceChildren(...[bandeau(), bilanDuMenage(), carte(), etatDesLieux(), propositions(), sensibles(), documents()].filter(Boolean)),
      window.scrollTo(0, y),
      actif && $2(actif) && $2(actif).focus({ preventScroll: !0 }));
  }
  function bandeau() {
    let l = [],
      R = S.releve;
    if (R) {
      let D = R.droits;
      (l.push(
        el("p", {
          classe: "douce",
          texte:
            "Relevé de la DSI" +
            (R.date ? " du " + jour2(R.date) : "") +
            " : emplacements, tailles et dates, sans lecture des documents. Une copie est dite probable quand le nom et la taille sont identiques." +
            (R.inaccessibles ? " " + X.pluriel(R.inaccessibles, "dossier n’a pas pu être relevé", "dossiers n’ont pas pu être relevés") + "." : "") +
            (R.coupee ? " Le relevé est trop long : la fin n’est pas prise en compte." : ""),
        }),
      ),
        D.lus &&
          l.push(
            el(
              "section",
              { classe: "etape-prep", id: "droits" },
              el("h3", { texte: "Qui peut entrer ?" }),
              el(
                "div",
                { classe: "chiffres" },
                [
                  [D.lecture, "dossiers lisibles par toute l’organisation"],
                  [D.ecriture, "dossiers modifiables par toute l’organisation"],
                  [D.rompus, "dossiers avec des droits particuliers"],
                  [D.orphelins, "droits donnés à des comptes supprimés"],
                ].map(([n, t]) => el("div", { classe: "chiffre" }, el("b", { texte: n.toLocaleString("fr-FR") }), el("span", { texte: t }))),
              ),
              D.ouverts.length
                ? el(
                    "details",
                    { classe: "dossier-sommaire" },
                    el("summary", {}, el("strong", { texte: "Dossiers modifiables par tous" })),
                    el(
                      "ul",
                      { classe: "fichiers" },
                      D.ouverts.slice(0, 100).map((c) => el("li", { classe: "fichier-ligne", texte: c })),
                    ),
                  )
                : null,
              el("p", {
                classe: "note",
                texte: "Un dossier ouvert à tous peut être voulu. À vérifier avec la DSI, en commençant par ceux qui contiennent des données de personnes.",
              }),
            ),
          ));
    }
    let masse = copieEnMasse(S.fichiers.map((f) => f.m));
    if (S.valides.length) {
      let p = progres(
        S.valides,
        S.fichiers.map((f) => f.c),
      );
      p.faits &&
        l.push(
          el(
            "div",
            { classe: "verdict pret" },
            el(
              "div",
              {},
              el("p", {
                classe: "verdict-titre",
                texte: p.reste ? "Ça avance : " + p.faits + " sur " + (p.faits + p.reste) : "Tout ce qui était validé est fait. Beau travail !",
              }),
              el("p", { texte: volume(p.octets) + " libérés depuis la première lecture." }),
            ),
          ),
        );
    }
    return (
      masse &&
        l.push(
          el("p", {
            classe: "douce",
            texte:
              masse.part +
              " % des fichiers portent la même date Windows, le " +
              masse.jour +
              " : sans doute une copie de serveur. " +
              (S.releve
                ? "Un relevé ne voit pas les vraies dates : pour la fraîcheur et les durées, lire le dossier lui-même."
                : "L’outil utilise la date enregistrée dans le document quand elle existe."),
          }),
        ),
      Date.now() > Date.parse(RELECTURE) &&
        l.push(el("p", { classe: "douce", texte: "Les durées de conservation datent de plus d’un an : les faire vérifier avant de s’en servir." })),
      S.statut === "prive" &&
        l.push(
          el("p", {
            classe: "douce",
            texte:
              "Les durées de conservation d’une association ou d’une entreprise (comptabilité, paie, contrats) sont fixées par d’autres textes, que l’outil ne connaît pas. Il propose seulement les copies, les versions dépassées et les fichiers techniques. Un organisme chargé d’une mission de service public relève, lui, des archives publiques.",
          }),
        ),
      l.length ? el("div", {}, l) : null
    );
  }
  var total = (q) => S.l.reduce((s, f) => (f.quoi === q ? { n: s.n + 1, o: s.o + f.o } : s), { n: 0, o: 0 });
  function bilanDuMenage() {
    let t = S.arbre,
      libres = total("libre"),
      visas = total("visa");
    return el(
      "section",
      { classe: "etape-prep" },
      el("h3", { texte: fichiersN(t.n) + ", " + volume(t.o) }),
      el("p", {
        texte:
          libres.n + visas.n
            ? "Jusqu’à " + volume(libres.o + visas.o) + " à libérer : " + volume(libres.o) + " sans visa, " + volume(visas.o) + " après visa des Archives."
            : "Rien à supprimer pour le moment.",
      }),
      el(
        "div",
        { classe: "quoi", role: "group", "aria-label": "Afficher seulement" },
        Object.keys(QUOI).map((q) => {
          let x3 = total(q);
          return el(
            "button",
            {
              type: "button",
              id: "quoi-" + q,
              classe: "quoi-carte",
              "aria-pressed": String(S.filtre === q),
              disabled: !x3.n,
              surclick: () => {
                ((S.filtre = S.filtre === q ? "" : q), rafraichir());
              },
            },
            el("span", { classe: "pastille q-" + q, "aria-hidden": "true" }),
            el("strong", { texte: QUOI[q].nom }),
            el("span", { classe: "quoi-n", texte: x3.n.toLocaleString("fr-FR") }),
            el("small", { texte: volume(x3.o) }),
            el("small", { classe: "quoi-aide", texte: QUOI[q].aide }),
          );
        }),
      ),
    );
  }
  var iciEtDessous = (f) => !S.chemin || f.c.startsWith(S.chemin + "/");
  function noeud() {
    let x3 = S.arbre;
    if (S.chemin)
      for (let d of S.chemin.split("/")) {
        if (!x3.enfants.has(d)) return ((S.chemin = ""), S.arbre);
        x3 = x3.enfants.get(d);
      }
    return x3;
  }
  var mesure = (x3) => (S.mesure === "o" ? volume(x3.o) : fichiersN(x3.n));
  function carte() {
    let n = noeud(),
      v = (x3) => (S.mesure === "o" ? x3.o : x3.n),
      L3 = 1e3,
      H = 460,
      dossiers = [...n.enfants.values()].map((e) => ({ v: v(e), d: e })),
      l = [...n.fichiers].map((f) => ({ v: S.mesure === "o" ? f.o : 1, f })).sort((a, b) => b.v - a.v),
      max2 = dossiers.length ? 24 : 70,
      autres = l.slice(max2),
      items = [...dossiers, ...l.slice(0, max2)];
    autres.length && items.push({ v: autres.reduce((s, x3) => s + x3.v, 0), reste: autres.map((x3) => x3.f) });
    let somme = items.reduce((s, x3) => s + x3.v, 0),
      petit = somme * 0.0035;
    (items.forEach((x3) => {
      x3.v = Math.max(x3.v, petit);
    }),
      items.sort((a, b) => b.v - a.v));
    let cases4 = decouper(
        items.filter((x3) => x3.v > 0),
        0,
        0,
        L3,
        H,
      ),
      bulle = el("div", { classe: "bulle-carte", id: "bulle-carte", role: "status", hidden: !0 }),
      montrer = (e, titre2, lignes2) => {
        (bulle.replaceChildren(el("strong", { texte: titre2 }), ...lignes2.map((t) => el("span", { texte: t }))), (bulle.hidden = !1));
        let r = e.currentTarget.getBoundingClientRect(),
          z = plan.getBoundingClientRect();
        ((bulle.style.left = Math.max(0, Math.min(z.width - 280, r.left - z.left + 10)) + "px"),
          (bulle.style.top = Math.min(z.height - 20, r.bottom - z.top + 4) + "px"));
      },
      cacher = () => {
        bulle.hidden = !0;
      },
      detail2 = (par) =>
        Object.keys(QUOI)
          .filter((q) => par[q])
          .map((q) => QUOI[q].nom + " : " + fichiersN(par[q].n) + ", " + volume(par[q].o)),
      eteint = (q) => (S.filtre && S.filtre !== q ? " eteint" : ""),
      plan = el(
        "div",
        {
          classe: "carte-dossier",
          id: "carte",
          role: "group",
          "aria-label": "Carte du dossier, " + (S.mesure === "o" ? "selon le poids" : "selon le nombre de fichiers"),
        },
        cases4.map(({ item, x: x3, y, l: w, h }) => {
          let style = "left:" + (x3 / L3) * 100 + "%;top:" + (y / H) * 100 + "%;width:" + (w / L3) * 100 + "%;height:" + (h / H) * 100 + "%",
            grand = w > 70 && h > 34;
          if (item.d) {
            let parts2 = decouper(
                Object.keys(QUOI)
                  .filter((q) => item.d.par[q])
                  .map((q) => ({ v: v(item.d.par[q]), q }))
                  .filter((p) => p.v > 0)
                  .sort((a, b) => b.v - a.v),
                0,
                0,
                w,
                Math.max(10, h - 24),
              ),
              dit2 = [mesure(item.d), ...detail2(item.d.par)];
            return el(
              "button",
              {
                type: "button",
                classe: "case",
                style,
                "aria-label": "Dossier " + item.d.nom + " : " + dit2.join(" ; ") + ". Ouvrir.",
                surclick: () => {
                  ((S.chemin = item.d.chemin), rafraichir(), $2("fil-carte").focus());
                },
                surpointerenter: (e) => montrer(e, item.d.nom, dit2),
                surfocus: (e) => montrer(e, item.d.nom, dit2),
                surpointerleave: cacher,
                surblur: cacher,
              },
              el("span", { classe: "case-nom", texte: grand ? decouperDossier(item.d.nom).nom : "" }),
              el(
                "span",
                { classe: "case-corps" },
                parts2.map((p) =>
                  el("span", {
                    classe: "part q-" + p.item.q + eteint(p.item.q),
                    style:
                      "left:" +
                      (p.x / w) * 100 +
                      "%;top:" +
                      (p.y / Math.max(10, h - 24)) * 100 +
                      "%;width:" +
                      (p.l / w) * 100 +
                      "%;height:" +
                      (p.h / Math.max(10, h - 24)) * 100 +
                      "%",
                  }),
                ),
              ),
            );
          }
          if (item.reste)
            return el(
              "div",
              {
                classe: "case fichier",
                style,
                surpointerenter: (e) => montrer(e, fichiersN(item.reste.length) + " plus petits", [volume(item.reste.reduce((s, f2) => s + f2.o, 0))]),
                surpointerleave: cacher,
              },
              el("span", { classe: "case-nom", texte: grand ? item.reste.length + " autres" : "" }),
            );
          let f = item.f,
            dit = [QUOI[f.quoi].nom, f.raison, volume(f.o)];
          return el(
            "button",
            {
              type: "button",
              classe: "case fichier" + eteint(f.quoi),
              style,
              "aria-label": f.nom + " : " + dit.join(" ; "),
              surclick: () => {
                if (f.quoi !== "garder") {
                  S.filtre = f.quoi;
                  let g = S.g.find((g2) => g2.fichiers.includes(f));
                  (S.ouverts.add(g.cle), rafraichir());
                  let z = $2("groupe-" + S.g.indexOf(g));
                  z && z.scrollIntoView({ block: "start", behavior: "smooth" });
                } else X.annoncer(f.nom + " : " + f.raison + ".");
              },
              surpointerenter: (e) => montrer(e, f.nom, dit),
              surfocus: (e) => montrer(e, f.nom, dit),
              surpointerleave: cacher,
              surblur: cacher,
            },
            el("span", { classe: "bande q-" + f.quoi }),
            el("span", { classe: "case-nom", texte: grand ? f.n : "" }),
          );
        }),
        bulle,
      ),
      etapes = S.chemin ? S.chemin.split("/") : [],
      fil = el(
        "nav",
        { classe: "chemins", id: "fil-carte", tabindex: "-1", "aria-label": "Emplacement dans la carte" },
        X.bouton(
          "lien",
          S.racine,
          () => {
            ((S.chemin = ""), rafraichir(), $2("fil-carte").focus());
          },
          "dossier",
        ),
        etapes.map((d, i2) =>
          X.bouton("lien", d, () => {
            ((S.chemin = etapes.slice(0, i2 + 1).join("/")), rafraichir(), $2("fil-carte").focus());
          }),
        ),
      ),
      lignes = [...n.enfants.values()].sort((a, b) => v(b) - v(a));
    return el(
      "section",
      { classe: "etape-prep" },
      el("h3", { texte: "La carte du dossier" }),
      el("p", { classe: "note", texte: "Plus une case est grande, plus elle pèse. La couleur dit quoi en faire. Un clic ouvre le dossier." }),
      el(
        "div",
        { classe: "fil-carte" },
        fil,
        el(
          "div",
          { classe: "segments" },
          [
            ["o", "Par poids"],
            ["n", "Par nombre"],
          ].map(([k, t]) =>
            el(
              "button",
              {
                type: "button",
                id: "mesure-" + k,
                classe: "segment",
                "aria-pressed": String(S.mesure === k),
                surclick: () => {
                  ((S.mesure = k), rafraichir());
                },
              },
              t,
            ),
          ),
        ),
      ),
      el(
        "ul",
        { classe: "legende" },
        Object.keys(QUOI)
          .filter((q) => n.par[q])
          .map((q) => el("li", {}, el("span", { classe: "pastille q-" + q, "aria-hidden": "true" }), QUOI[q].nom)),
      ),
      plan,
      lignes.length
        ? el(
            "details",
            { classe: "dossier-sommaire" },
            el("summary", {}, el("strong", { texte: "Voir la carte en tableau" })),
            el(
              "div",
              { classe: "tableau", tabindex: "0", role: "group", "aria-label": "Carte en tableau" },
              el(
                "table",
                {},
                el(
                  "thead",
                  {},
                  el(
                    "tr",
                    {},
                    ["Dossier", "Fichiers", "Poids", ...Object.keys(QUOI).map((q) => QUOI[q].court)].map((t) => el("th", { scope: "col", texte: t })),
                  ),
                ),
                el(
                  "tbody",
                  {},
                  lignes.map((e) =>
                    el(
                      "tr",
                      {},
                      [e.nom, e.n, volume(e.o), ...Object.keys(QUOI).map((q) => (e.par[q] ? e.par[q].n : ""))].map((t, i2) =>
                        el(i2 ? "td" : "th", { texte: String(t), scope: i2 ? void 0 : "row" }),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          )
        : null,
    );
  }
  function etatDesLieux() {
    let A = S.audit;
    return el(
      "section",
      { classe: "etape-prep", id: "audit" },
      el("h3", { texte: "L’état du dossier" }),
      el("p", { texte: phraseAudit(A) }),
      el(
        "div",
        { classe: "mesures" },
        A.mesures.map((m) =>
          el(
            "div",
            { classe: "mesure" },
            el("div", { classe: "mesure-tete" }, el("strong", { texte: m.nom }), el("b", { texte: m.incertain ? "–" : m.valeur + " %" })),
            el("div", { classe: "jauge", "aria-hidden": "true" }, el("span", { style: "width:" + (m.incertain ? 0 : m.valeur) + "%" })),
            el("small", {
              texte: m.incertain
                ? "Pas mesurable pour le moment : les dates viennent d’une copie de serveur."
                : "Part des " + m.dit + (m.defaut ? ". " + m.defaut.toLocaleString("fr-FR") + " à revoir." : "."),
            }),
          ),
        ),
      ),
      voletIA() ? el(
        "details",
        { classe: "dossier-sommaire" },
        el(
          "summary",
          {},
          el("strong", { texte: "Avant de confier ce dossier à une IA" }),
          el("span", { classe: "discret", texte: pretPourIA(A).filter((c) => c.ok).length + " conditions remplies sur " + pretPourIA(A).length }),
        ),
        el("p", { classe: "note", texte: "Une IA qui agit seule amplifie les défauts d’un dossier. Ces conditions sont nécessaires, pas suffisantes." }),
        el(
          "ul",
          { classe: "fichiers" },
          pretPourIA(A).map((c) =>
            el(
              "li",
              { classe: "fichier-ligne" },
              el("span", { classe: "fichier-nom" }, el("strong", { texte: c.nom }), c.reste && el("small", { texte: c.reste })),
              el("span", { texte: c.ok ? "Rempli" : "À faire" }),
            ),
          ),
        ),
      ) : null,
      el(
        "div",
        { classe: "actions" },
        bouton2("L’état du dossier (Word)", null, () => {
          let C = S.champs;
          (X.telecharger(
            "Etat du dossier " + new Date().toISOString().slice(0, 10) + ".docx",
            rapportWord(A, {
              racine: S.racine,
              service: C.service || "",
              redacteur: C.redacteur || "",
              statut: S.statut,
              complet: !!S.complet,
              version: X.version,
            }),
            WORD,
          ),
            X.annoncer("C’est prêt : le rapport est dans les téléchargements."));
        }),
      ),
      el("p", {
        classe: "note",
        texte: "Des comptages simples, expliqués dans le rapport. Il porte sur les fichiers, pas sur les logiciels ni les pratiques.",
      }),
    );
  }
  var lienTexte = (k, court2) =>
    el(
      "a",
      { classe: "texte-loi", href: TEXTES[k].url, target: "_blank", rel: "noopener noreferrer", title: TEXTES[k].nom + " (site officiel, sur Internet)" },
      court2 || TEXTES[k].nom,
    );
  function propositions() {
    let g = S.g.map((x3, i2) => ({ ...x3, i: i2, ici: x3.fichiers.filter(iciEtDessous) })).filter((x3) => x3.ici.length && (!S.filtre || x3.quoi === S.filtre)),
      faits = valides().length,
      tout = S.l.filter((f) => f.quoi !== "garder").length,
      tranches = S.l.filter((f) => f.quoi !== "garder" && S.choix.has(f.c)).length,
      sans = S.filtre === "garder" ? "Les fichiers à garder n’ont pas besoin de décision." : "Aucune proposition ici.";
    return el(
      "section",
      { classe: "etape-prep", id: "propositions" },
      el("h3", { texte: "Les propositions" + (S.chemin ? " dans « " + S.chemin.split("/").pop() + " »" : "") }),
      el("p", {
        classe: "note",
        texte: tranches
          ? tranches + " sur " + tout + " traités, dont " + faits + " validés. Rien n’est supprimé : les décisions servent à préparer les listes."
          : "Valider ou garder, par groupe ou fichier par fichier. Rien n’est supprimé : les décisions servent à préparer les listes.",
      }),
      el(
        "div",
        {
          classe: "jauge",
          role: "progressbar",
          "aria-valuemin": "0",
          "aria-valuemax": String(tout),
          "aria-valuenow": String(tranches),
          "aria-label": "Propositions traitées",
        },
        el("span", { style: "width:" + (tout ? (100 * tranches) / tout : 0) + "%" }),
      ),
      g.length ? g.map(groupe) : el("p", { texte: sans }),
    );
  }
  function decider(l, v) {
    (l.forEach((f) => S.choix.set(f.c, v === "non" ? "non" : f.quoi)), rafraichir());
  }
  function groupe(g) {
    let oui = g.ici.filter((f) => S.choix.get(f.c) === f.quoi).length,
      non = g.ici.filter((f) => S.choix.get(f.c) === "non").length,
      corps = el("div", { classe: "groupe-corps" }),
      t = g.type && g.genre !== "versionc" ? g.type : null,
      remplir = () => {
        let k = S.montres.get(g.cle) || LOT;
        corps.replaceChildren(
          ...[
            el("ul", { classe: "fichiers" }, g.ici.slice(0, k).map(ligne)),
            g.ici.length > k
              ? X.bouton("bouton", "Afficher la suite (" + (g.ici.length - k) + ")", () => {
                  (S.montres.set(g.cle, k + 200), remplir());
                })
              : null,
          ].filter(Boolean),
        );
      },
      d = el("details", { classe: "dossier-sommaire", open: S.ouverts.has(g.cle) }, el("summary", { id: "voir-" + g.i }, "Voir les fichiers"), corps);
    (d.addEventListener("toggle", () => {
      d.open ? (S.ouverts.add(g.cle), corps.firstChild || remplir()) : S.ouverts.delete(g.cle);
    }),
      S.ouverts.has(g.cle) && remplir());
    let CONSEIL = {
      copie: "Le même contenu existe ailleurs dans le dossier : un exemplaire est gardé.",
      version: "Vérifier que la version gardée est bien la bonne avant de valider.",
      technique: "Créés par Word, Windows ou un téléchargement interrompu. Fermer les documents ouverts avant de les supprimer.",
      ancien: "Ancien ne veut pas dire inutile. L’outil n’a pas reconnu le type de ces fichiers.",
      reference: "Un modèle ou une règle ancienne peut être toujours en vigueur : demander au service qui l’a écrite.",
      versionc: "Ces documents se conservent : demander aux Archives avant d’écarter une ancienne version.",
    };
    return el(
      "article",
      { classe: "proposition bord-" + g.quoi, id: "groupe-" + g.i },
      el(
        "div",
        { classe: "proposition-tete" },
        el("span", { classe: "usage" }, el("span", { classe: "pastille q-" + g.quoi, "aria-hidden": "true" }), QUOI[g.quoi].nom),
        el("h4", { texte: g.titre }),
        el("p", {
          classe: "discret",
          texte:
            fichiersN(g.ici.length) +
            " · " +
            volume(g.ici.reduce((s, f) => s + f.o, 0)) +
            (oui ? " · " + oui + (oui > 1 ? " validés" : " validé") : "") +
            (non ? " · " + non + (non > 1 ? " gardés" : " gardé") : ""),
        }),
      ),
      t
        ? el(
            "p",
            { classe: "pourquoi" },
            t.sort === "P"
              ? t.note + " "
              : "Durée : " +
                  t.ans +
                  (t.ans > 1 ? " ans" : " an") +
                  (t.fin ? " à compter de " + t.fin : "") +
                  ", puis " +
                  sortDe(t) +
                  ". " +
                  (t.note ? t.note + " " : "") +
                  reference(t) +
                  ". ",
            lienTexte(t.texte, "Voir le texte"),
          )
        : el("p", { classe: "pourquoi", texte: CONSEIL[g.genre] || "" }),
      el(
        "div",
        { classe: "actions" },
        el(
          "button",
          {
            type: "button",
            id: "oui-" + g.i,
            classe: "bouton" + (oui === g.ici.length ? " fait" : ""),
            "aria-pressed": String(oui === g.ici.length),
            surclick: () => decider(g.ici, "oui"),
          },
          icone("coche"),
          VALIDER[g.quoi],
        ),
        el(
          "button",
          { type: "button", id: "non-" + g.i, classe: "bouton", "aria-pressed": String(non === g.ici.length), surclick: () => decider(g.ici, "non") },
          "Garder",
        ),
      ),
      d,
    );
  }
  function ligne(f) {
    let v = S.choix.get(f.c),
      F3 = fraicheur({ m: f.m, p: f.p }),
      mettre = (x3) => {
        (S.choix.set(f.c, x3 === "non" ? "non" : f.quoi), rafraichir());
      };
    return el(
      "li",
      { classe: "fichier-ligne" },
      el(
        "span",
        { classe: "fichier-nom" },
        el("strong", { texte: f.nom }),
        el("small", { texte: (f.dossiers.join(" › ") || "Racine") + " · " + volume(f.o) + (F3 ? " · " + F3.date + " (" + F3.origine + ")" : "") }),
        el("small", { classe: "raison", texte: f.raison }),
        f.sensible ? el("small", { classe: "attention", texte: "Le nom évoque une pièce personnelle" }) : null,
      ),
      el(
        "span",
        { classe: "fichier-actions" },
        S.releve ? null : X.bouton("lien", "Voir", () => X.voirFichier(S.liste[f.i][1], f.nom)),
        el(
          "button",
          {
            type: "button",
            classe: "lien",
            "aria-pressed": String(v === f.quoi),
            "aria-label": VALIDER[f.quoi] + " : " + f.nom,
            surclick: () => mettre("oui"),
          },
          "Valider",
        ),
        el(
          "button",
          { type: "button", classe: "lien", "aria-pressed": String(v === "non"), "aria-label": "Garder " + f.nom, surclick: () => mettre("non") },
          "Garder",
        ),
      ),
    );
  }
  function sensibles() {
    let l = S.l.filter((f) => f.sensible && iciEtDessous(f));
    return l.length
      ? el(
          "section",
          { classe: "etape-prep" },
          el("h3", { texte: "Pièces personnelles, d’après leur nom" }),
          el("p", {
            texte:
              "CV, RIB, bulletins de paie, pièces d’identité, certificats : leur place est rarement dans un dossier partagé. À déplacer vers un espace réservé, ou à traiter avec le service concerné.",
          }),
          el(
            "details",
            { classe: "dossier-sommaire" },
            el("summary", {}, el("strong", { texte: fichiersN(l.length) })),
            el(
              "ul",
              { classe: "fichiers" },
              l
                .slice(0, 80)
                .map((f) =>
                  el(
                    "li",
                    { classe: "fichier-ligne" },
                    el("span", { classe: "fichier-nom" }, el("strong", { texte: f.nom }), el("small", { texte: f.dossiers.join(" › ") || "Racine" })),
                    S.releve ? null : X.bouton("lien", "Voir", () => X.voirFichier(S.liste[f.i][1], f.nom)),
                  ),
                ),
            ),
          ),
          el("p", { classe: "note", texte: "Repérage par le nom seulement. Le contenu est examiné quand on prépare un guide à partager." }),
        )
      : null;
  }
  var bouton2 = (t, n, action, ic = "baisser") => X.bouton("bouton", t + (n === null ? "" : " (" + n + ")"), action, ic, n === 0 ? { disabled: !0 } : {}),
    liste = (l, plus) =>
      csv([
        ["À faire", "Emplacement", "Fichier", "Dernière mise à jour", "Origine de la date", "Taille", "Raison", "Exemplaire gardé", "Texte de référence"],
        ...l.map((f) => {
          let F3 = fraicheur({ m: f.m, p: f.p });
          return [
            VALIDER[f.quoi],
            S.racine + "\\" + f.dossiers.join("\\"),
            f.nom,
            F3 ? F3.date : "",
            F3 ? F3.origine : "",
            volume(f.o),
            f.raison,
            f.garde === void 0 ? "" : S.l[f.garde].c.replace(/\//g, "\\"),
            f.type ? reference(f.type) : "",
          ].concat(plus || []);
        }),
      ]);
  function documents() {
    let V2 = {
        libre: valides("libre"),
        visa: valides("visa"),
        autres: S.l.filter((f) => /^(trier|verser|decider)$/.test(f.quoi) && S.choix.get(f.c) === f.quoi),
      },
      A = X.archives || {},
      date = new Date().toISOString().slice(0, 10),
      C = S.champs,
      champ2 = (id, t, aide2) => {
        let i2 = el("input", { type: "text", classe: "saisie", id: "menage-" + id, maxlength: "120", placeholder: aide2 || "" });
        return (
          (i2.value = C[id] || ""),
          i2.addEventListener("input", () => {
            C[id] = i2.value.trim();
          }),
          el("div", {}, el("label", { classe: "etiquette", for: "menage-" + id, texte: t }), i2)
        );
      },
      garder = () => {
        S.valides = S.l.filter((f) => S.choix.get(f.c) === f.quoi).map((f) => ({ c: f.c, o: f.o, quoi: f.quoi }));
      },
      csvType = "text/csv;charset=utf-8",
      infos = () => ({ racine: S.racine, service: C.service || "", redacteur: C.redacteur || "", archives: A, version: X.version }),
      manque = el("p", { classe: "manque", id: "menage-manque", role: "alert" }),
      pret = () => (C.atteste ? !0 : ((manque.textContent = "Cocher d’abord la case ci-dessus."), $2("menage-atteste").focus(), !1)),
      constats3 = S.g.filter((g) => /^(copie|version|ancien|technique|reference)$/.test(g.genre)).map((g) => g.titre + " : " + fichiersN(g.fichiers.length)),
      importer = el("input", {
        type: "file",
        accept: ".json,application/json",
        classe: "invisible",
        id: "menage-plan",
        tabindex: "-1",
        "aria-label": "Plan enregistré",
      });
    return (
      importer.addEventListener("change", async () => {
        let f = importer.files[0];
        ((importer.value = ""), f && reprendre(f));
      }),
      el(
        "section",
        { classe: "etape-prep", id: "menage-documents" },
        el("h3", { texte: "Les documents prêts à l’emploi" }),
        el("p", { texte: "Ils se remplissent avec les propositions validées. Chacun est un nouveau fichier, dans les téléchargements." }),
        el(
          "div",
          { classe: "deux-champs" },
          champ2("service", "Service", "Direction ou service producteur"),
          champ2("redacteur", "Rédacteur (fonction)", "Exemple : assistante de gestion"),
          champ2("referent", "Référent du dossier (fonction)", "Qui veille à l’ordre du dossier"),
        ),
        el(
          "div",
          { classe: "livrable" },
          el("h4", { texte: "1. Supprimer sans visa" }),
          el("p", {
            texte:
              "Copies, versions dépassées et fichiers techniques. Prévenir l’informatique avant : une sauvegarde rattrape une erreur." +
              (S.statut === "public"
                ? " Les doubles et les brouillons s’éliminent en général sans visa : faire confirmer cette règle une fois par les Archives."
                : ""),
          }),
          bouton2("Liste à supprimer", V2.libre.length, () => {
            (garder(),
              X.telecharger("A supprimer sans visa " + date + ".csv", liste(V2.libre), csvType),
              X.annoncer("C’est prêt : la liste est dans les téléchargements."));
          }),
        ),
        S.statut === "public"
          ? el(
              "div",
              { classe: "livrable" },
              el("h4", { texte: "2. Demander le visa des Archives" }),
              el(
                "p",
                {},
                "Les archives publiques ne se suppriment qu’après visa : ",
                lienTexte("R21214", "Code du patrimoine, article R212-14"),
                ". Une suppression sans accord est punie de trois ans d’emprisonnement et de 45 000 € d’amende : ",
                lienTexte("L2143", "article L214-3"),
                ".",
              ),
              el(
                "label",
                { classe: "accord" },
                coche("atteste", !!C.atteste, (v) => {
                  ((C.atteste = v), v && (manque.textContent = ""));
                }),
                el("span", { texte: "Aucun contentieux, contrôle ou audit en cours ne concerne ces fichiers." }),
              ),
              manque,
              el(
                "div",
                { classe: "actions" },
                bouton2("Projet de bordereau (Word)", V2.visa.length, () => {
                  pret() &&
                    (garder(),
                    X.telecharger("Projet de bordereau d elimination " + date + ".docx", bordereauWord(V2.visa, infos()), WORD),
                    X.annoncer("C’est prêt : le projet de bordereau est dans les téléchargements."));
                }),
                bouton2("Liste jointe (Excel)", V2.visa.length, () => {
                  pret() &&
                    (garder(),
                    X.telecharger("Liste jointe au bordereau " + date + ".csv", liste(V2.visa), csvType),
                    X.annoncer("C’est prêt : la liste est dans les téléchargements."));
                }),
                bouton2(
                  "Copier le courriel aux Archives",
                  V2.visa.length,
                  () => {
                    pret() && X.copier(courrielArchives(V2.visa, infos()), "Courriel copié. À coller dans la messagerie.");
                  },
                  "copier",
                ),
                bouton2("À trier, à verser, à demander (Excel)", V2.autres.length, () => {
                  (garder(),
                    X.telecharger("Questions aux Archives " + date + ".csv", liste(V2.autres), csvType),
                    X.annoncer("C’est prêt : la liste est dans les téléchargements."));
                }),
              ),
              A.nom
                ? el(
                    "p",
                    { classe: "note" },
                    "Contact : " + A.nom + (A.mail ? ", " + A.mail : "") + ". ",
                    A.page ? el("a", { classe: "texte-loi", href: A.page, target: "_blank", rel: "noopener noreferrer" }, "Leur procédure") : null,
                    A.bordereau ? " · " : null,
                    A.bordereau
                      ? el("a", { classe: "texte-loi", href: A.bordereau, target: "_blank", rel: "noopener noreferrer" }, "Leur bordereau officiel")
                      : null,
                    ". Le projet préparé ici reprend les renseignements demandés ; le reporter sur leur modèle si les Archives le souhaitent.",
                  )
                : null,
            )
          : null,
        el(
          "div",
          { classe: "livrable" },
          el("h4", { texte: (S.statut === "public" ? "3" : "2") + ". Et pour la suite" }),
          el("p", { texte: "Une page à poser dans le dossier : où ranger, comment nommer, quoi garder, qui veille." }),
          el(
            "div",
            { classe: "actions" },
            bouton2("Les règles du dossier (Word)", null, () => {
              (X.telecharger(
                "Regles du dossier.docx",
                reglesWord({
                  racine: S.racine,
                  statut: S.statut,
                  rubriques: [...S.arbre.enfants.keys()].filter((d) => !dossierVague(d)).sort((a, b) => a.localeCompare(b, "fr", { numeric: !0 })),
                  constats: constats3,
                  referent: C.referent || "",
                  version: X.version,
                }),
                WORD,
              ),
                X.annoncer("C’est prêt : les règles sont dans les téléchargements."));
            }),
            bouton2("Enregistrer le plan", null, () => {
              (garder(),
                X.telecharger(
                  "Plan de nettoyage " + date + ".json",
                  JSON.stringify({
                    type: "plan-de-nettoyage",
                    v: 1,
                    racine: S.racine,
                    date,
                    statut: S.statut,
                    valides: S.valides,
                    gardes: [...S.choix].filter((x3) => x3[1] === "non").map((x3) => x3[0]),
                  }),
                  "application/json",
                ),
                X.annoncer("Plan enregistré. Le rouvrir ici pour continuer un autre jour."));
            }),
            bouton2("Reprendre un plan", null, () => importer.click(), "dossier"),
            bouton2("Relire le dossier", null, () => X.relire(), "dossier"),
            importer,
          ),
        ),
      )
    );
  }
  async function reprendre(f) {
    try {
      if (f.size > 2e7) throw new Error("taille");
      let p = JSON.parse(await f.text());
      if (!p || p.type !== "plan-de-nettoyage" || !Array.isArray(p.valides) || !Array.isArray(p.gardes) || typeof p.racine != "string")
        throw new Error("format");
      if (p.racine !== S.racine) {
        X.annoncer("Ce plan concerne le dossier « " + p.racine.slice(0, 60) + " ».");
        return;
      }
      ((S.valides = p.valides
        .filter((x3) => x3 && typeof x3.c == "string" && VALIDER[x3.quoi])
        .map((x3) => ({ c: x3.c, o: Number(x3.o) || 0, quoi: x3.quoi }))),
        S.valides.forEach((x3) => {
          let g = S.parChemin.get(x3.c);
          g && g.quoi === x3.quoi && S.choix.set(x3.c, x3.quoi);
        }),
        p.gardes.forEach((c) => {
          typeof c == "string" && S.parChemin.has(c) && S.choix.set(c, "non");
        }),
        rafraichir(),
        X.annoncer("Plan repris."));
    } catch {
      X.annoncer("Ce fichier n’est pas un plan de nettoyage.");
    }
  }
  var CRITERES = {
      complet: { nom: "Complet", dit: "cases attendues bien remplies", norme: "complétude" },
      juste: { nom: "Juste", dit: "cases vérifiables sans erreur (dates, codes, clés de contrôle)", norme: "exactitude" },
      coherent: { nom: "Cohérent", dit: "cases remplies écrites de la même façon", norme: "cohérence" },
      unique: { nom: "Sans doublon", dit: "lignes présentes une seule fois", norme: "cohérence" },
      clair: { nom: "Compréhensible", dit: "colonnes au titre clair et unique", norme: "compréhensibilité" },
    },
    REGLES = {
      vide: ["complet", 2, "Cases vides dans une colonne presque toujours remplie", "Compléter, ou dire pourquoi l’information manque."],
      bouchon: ["complet", 2, "Réponses de remplissage (« ? », « à compléter », « NC »)", "Laisser vide ou donner la vraie valeur."],
      presquevide: ["complet", 1, "Colonne presque vide", "Se demander si elle sert encore ; sinon la retirer."],
      dateimpossible: ["juste", 3, "Dates impossibles", "Corriger à la source : le jour n’existe pas, ou l’année est aberrante."],
      datefuture: ["juste", 3, "Date de naissance dans le futur ou trop ancienne", "Vérifier sur la pièce d’origine."],
      ordre: ["juste", 3, "Date de fin avant la date de début", "Vérifier les deux dates."],
      siret: ["juste", 3, "SIRET ou SIREN dont la clé est fausse", "Vérifier sur l’annuaire des entreprises."],
      insee: ["juste", 3, "Codes INSEE mal formés", "Attendu : cinq caractères. Un zéro au début se perd quand la colonne est en nombre."],
      postal: ["juste", 2, "Codes postaux mal formés", "Attendu : cinq chiffres, zéro de tête compris."],
      courriel: ["juste", 2, "Adresses électroniques mal formées", "Corriger ou retirer."],
      telephone: ["juste", 2, "Numéros de téléphone mal formés", "Attendu : dix chiffres, zéro de tête compris. Mettre la colonne en texte."],
      cle: ["juste", 3, "Numéro dont la clé de contrôle est fausse", "Vérifier sur la pièce d’origine."],
      uai: ["juste", 2, "Codes d’établissement scolaire mal formés", "Attendu : sept chiffres et une lettre."],
      faute: ["juste", 3, "Erreurs de calcul (#REF!, #N/A…)", "Réparer la formule : la cellule d’origine a disparu ou la recherche échoue."],
      eloigne: ["juste", 1, "Valeurs très éloignées des autres", "Peut être normal. Vérifier une erreur de frappe ou d’unité."],
      melange: [
        "coherent",
        2,
        "Nature différente du reste de la colonne",
        "Une colonne, une seule sorte d’information ; les commentaires vont dans une colonne à part.",
      ],
      nombretexte: ["coherent", 3, "Nombres enregistrés comme du texte", "Les convertir en nombres : sinon les totaux les ignorent."],
      datetexte: ["coherent", 2, "Dates enregistrées comme du texte", "Les convertir en dates : sinon les tris et les calculs sont faux."],
      graphie: ["coherent", 2, "Même valeur écrite de plusieurs façons", "Choisir une écriture et passer à une liste déroulante."],
      frappe: ["coherent", 1, "Valeur rare, presque identique à une autre", "Sans doute une faute de frappe : à vérifier."],
      multiple: ["coherent", 2, "Plusieurs informations dans une même case", "Une information par case : ajouter des colonnes ou des lignes."],
      doublon: ["unique", 3, "Lignes entièrement identiques", "Garder une seule ligne."],
      identifiant: ["unique", 3, "Identifiant utilisé plusieurs fois", "Un identifiant désigne une seule chose : corriger ou fusionner."],
      homonyme: ["unique", 1, "Même personne présente plusieurs fois", "Peut être normal. Vérifier s’il s’agit d’un doublon."],
      sanstitre: ["clair", 3, "Colonnes sans titre", "Donner un titre à chaque colonne."],
      titredouble: ["clair", 3, "Titres de colonnes en double", "Un titre différent par colonne."],
      titreflou: ["clair", 1, "Titres de colonnes trop vagues", "Dire ce que contient la colonne, avec son unité."],
      entete: ["clair", 2, "Aucune ligne de titres reconnue", "La première ligne doit porter les titres des colonnes."],
      avant: ["clair", 1, "Lignes de présentation au-dessus du tableau", "Les mettre dans un onglet « À lire » : un tableau commence par ses titres."],
      fusion: ["clair", 2, "Cellules fusionnées", "Les défusionner : elles faussent les tris, les filtres et les imports."],
      trou: ["clair", 1, "Lignes vides au milieu du tableau", "Les retirer : elles coupent les tris et les filtres en deux."],
      total: ["clair", 2, "Lignes de total mêlées aux données", "Sortir les totaux du tableau : ils seraient comptés deux fois."],
      masquee: ["clair", 1, "Onglets masqués", "Vérifier ce qu’ils contiennent avant tout partage."],
      externe: ["clair", 2, "Liens vers d’autres classeurs", "Le tableau dépend d’un autre fichier : le dire, ou copier la donnée."],
    },
    AN2 = 365.25 * 864e5,
    MAX_ADR = 3e3,
    VRAI_NOMBRE = /^[-+]?(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d+)?\s?(?:€|%)?$/,
    BOUCHON =
      /^(?:\?+|x{2,}|-{2,}|\.{2,}|_+|nc|n\/?c|na|n\/?a|nr|nsp|neant|inconnue?s?|a (?:completer|preciser|renseigner|voir|definir)|non (?:renseignee?|communiquee?|connue?)|ras|vide|null|tbd)$/i,
    MOIS2 = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
  function dateEcrite(t) {
    let m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})(?:\s+\d{1,2}[:h]\d{2}(?::\d{2})?)?$/.exec(t),
      j,
      mo2,
      a;
    if (m) ((j = +m[1]), (mo2 = +m[2]), (a = +m[3]), m[3].length === 2 && (a += a > 40 ? 1900 : 2e3));
    else if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ]\d{2}:\d{2}.*)?$/.exec(t))) ((a = +m[1]), (mo2 = +m[2]), (j = +m[3]));
    else if ((m = /^(?:(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) )?(\d{1,2})(?:er)? ([a-z]+) (\d{4})$/.exec(plierMot(t))) && MOIS2[m[2]])
      ((j = +m[1]), (mo2 = MOIS2[m[2]]), (a = +m[3]));
    else return null;
    let d = new Date(Date.UTC(a, mo2 - 1, j));
    return mo2 < 1 || mo2 > 12 || j < 1 || d.getUTCDate() !== j || d.getUTCMonth() !== mo2 - 1 ? "faux" : new Jour(d.getTime());
  }
  function luhn(t) {
    let s = 0;
    for (let i2 = 0; i2 < t.length; i2++) {
      let c = +t[t.length - 1 - i2];
      (i2 % 2 && ((c *= 2), c > 9 && (c -= 9)), (s += c));
    }
    return s % 10 === 0;
  }
  var siretValide = (t) =>
      /^\d{14}$/.test(t) ? luhn(t) || (t.startsWith("356000000") && [...t].reduce((s, c) => s + +c, 0) % 5 === 0) : /^\d{9}$/.test(t) && luhn(t),
    serre = (t) => String(t).replace(/[\s.\-\u00a0\u202f]/g, ""),
    COURRIEL = /^[^\s@,;<>]{1,64}@[a-z0-9.\-]{1,200}\.[a-z]{2,24}$/i,
    TEL = /^(?:0[1-9]\d{8}|(?:\+|00)\d{8,14}|\d{2,4})$/,
    TITRES = [
      ["nir", /\b(nir|nss|secu|securite sociale)\b/],
      ["iban", /\b(iban|rib)\b/],
      ["siret", /\bsiret\b/],
      ["siren", /\bsiren\b/],
      ["uai", /\b(uai|rne)\b/],
      ["courriel", /\b(mail|e mail|courriel|email|adresse electronique|messagerie)s?\b/],
      ["telephone", /\b(tel|telephone|portable|mobile|fax|gsm)\b/],
      ["insee", /\b(insee|cog)\b/],
      ["postal", /\b(code postal|cp)\b/],
      ["date", /^(date|jour)\b|\b(date|ne le|nee le|echeance)\b/],
      ["annee", /^(annee|exercice|millesime)$/],
      ["montant", /\b(montant|euros?|cout|prix|ttc|ht|budget|depenses?|recettes?|tarif|subvention (?:demandee|accordee|versee))\b/],
    ],
    PERSO = [
      [
        "sensible",
        /\b(handicap|incapacite|pathologies?|diagnostic|maladie|medical|medecin|traitement medical|allergies?|gir|aah|aeeh|pch|invalidite|grossesse|sante|vaccin\w*|religion|syndicat|syndical\w*|origine ethnique|opinion|nir|nss|securite sociale|secu|casier|condamnation|jugement|placement|ase)\b/,
      ],
      ["social", /\b(rsa|revenus?|ressources|quotient|allocataires?|apa|situation familiale|nationalite|surendettement|caf|salaire|remuneration|iban|rib)\b/],
      [
        "identite",
        /^(noms?|prenoms?|nom (et )?prenoms?|prenom (et )?nom|nom d usage|nom de naissance|nom de famille|civilite|sexe|genre|age|matricule|agent|agents|usager|beneficiaire|enfant|eleve|candidate?|demandeur|representant legal|tuteur|conjoint)\b|\b(date de naissance|naissance|nee? le|lieu de naissance|nom (?:de l |du |de la )?(?:agent|enfant|usager|beneficiaire|eleve|demandeur|allocataire|candidat|referent|responsable))\b/,
      ],
      ["coordonnees", /\b(adresse|domicile|rue|telephone|tel|portable|mobile|mail|e mail|courriel|email)\b/],
    ],
    NOM_ORGANISME =
      /\b(association|commune|structure|organisme|entreprise|societe|etablissement|college|batiment|site|fournisseur|mairie|service|direction|collectivite|equipement|club|epci)\b/;
  function personnelDe(titre2, avecPersonnes = !0) {
    let t = plierMot(titre2);
    for (let [k, re] of PERSO)
      if (re.test(t))
        return (/^(identite|coordonnees)$/.test(k) && NOM_ORGANISME.test(t)) || (/^noms?$/.test(t) && !avecPersonnes) || (k === "coordonnees" && !avecPersonnes)
          ? ""
          : k;
    return "";
  }
  var FLOU = /^(colonne|column|champ|field|donnees?|valeur|info|divers|autre|test|f|c|col)? ?\d*$/,
    PAIRE = [
      [/\bdebut\b/, "debut", "fin"],
      [/\barrivee\b/, "arrivee", "depart"],
      [/\bouverture\b/, "ouverture", "cloture"],
      [/\bouverture\b/, "ouverture", "fermeture"],
      [/\bentree\b/, "entree", "sortie"],
      [/\bsignature\b/, "signature", "expiration"],
      [/\bdepot\b/, "depot", "decision"],
    ],
    estVide = (c) => c === "" || c === void 0 || c === null || (typeof c == "string" && !c.trim());
  function trouverEntete(lignes) {
    let n = Math.min(lignes.length, 25),
      plein = (l) => l.filter((c) => !estVide(c)).length,
      large =
        lignes
          .slice(0, 60)
          .map(plein)
          .sort((a, b) => b - a)[Math.min(3, Math.max(0, Math.min(lignes.length, 60) - 1))] || 0;
    for (let i2 = 0; i2 < n; i2++) {
      let l = lignes[i2].filter((c) => !estVide(c)),
        textes = l.filter((c) => typeof c == "string" && !VRAI_NOMBRE.test(c.trim()) && !(dateEcrite(c.trim()) instanceof Jour));
      if (
        l.length >= Math.max(2, large * 0.6) &&
        textes.length >= l.length * 0.8 &&
        new Set(textes.map((t) => plierMot(t))).size >= textes.length * 0.7 &&
        i2 + 1 < lignes.length
      )
        return i2;
    }
    return -1;
  }
  function analyserFeuille(f, { brut = !1, maintenant = Date.now() } = {}) {
    let e = trouverEntete(f.lignes),
      entete2 = e >= 0 ? f.lignes[e] : [],
      larg = f.lignes.reduce((m, l) => Math.max(m, l.length), 0),
      anomalies = [],
      signaler = (regle, col, n, adr = [], plus = {}) => {
        n > 0 && anomalies.push({ regle, critere: REGLES[regle][0], poids: REGLES[regle][1], col, n, adr: adr.slice(0, MAX_ADR), ...plus });
      },
      corps = [],
      totaux = [],
      trous = 0,
      avantNo = e >= 0 ? f.nos[e] : 0;
    for (let i2 = e + 1; i2 < f.lignes.length; i2++) {
      let l = f.lignes[i2],
        no = f.nos[i2];
      (avantNo && no > avantNo + 1 && (trous += no - avantNo - 1), (avantNo = no));
      let p = l.find((c) => !estVide(c));
      if (p === void 0) {
        trous++;
        continue;
      }
      if (typeof p == "string" && /^(sous[- ]?)?total(aux)?\b/i.test(p.trim()) && corps.length) {
        totaux.push(no);
        continue;
      }
      corps.push([l, no]);
    }
    if (larg < 2 || corps.length < 3) return null;
    let cols = [],
      titres = Array.from({ length: larg }, (_, j) =>
        estVide(entete2[j])
          ? ""
          : String(
              entete2[j] instanceof Jour
                ? new Date(entete2[j].t).toLocaleDateString("fr-FR", { timeZone: "UTC" })
                : entete2[j] instanceof Faute
                  ? entete2[j].e
                  : entete2[j],
            )
              .replace(/\s+/g, " ")
              .trim(),
      ),
      N2 = corps.length,
      plies = titres.map(plierMot),
      avecPersonnes = plies.some((t) => /\b(prenoms?|civilite|naissance|matricule|nee? le)\b/.test(t)),
      bilan = { cases: 0, attendues: 0, remplies: 0, verifiables: 0, fausses: 0, ecrites: 0, incoherentes: 0 },
      sansTitre = [],
      flous = [],
      vusTitres = new Map();
    for (let j = 0; j < larg; j++) {
      let t = plies[j],
        C2 = lettre(j),
        vides = [],
        bouchons = [],
        fautes = [],
        K = { nombre: 0, date: 0, texte: 0, bool: 0 },
        valeurs = [],
        multiples = 0,
        mult = [];
      for (let [l, no] of corps) {
        let c = l[j];
        if (estVide(c)) {
          vides.push(no);
          continue;
        }
        if (c instanceof Faute) {
          fautes.push(no);
          continue;
        }
        if (typeof c == "string") {
          let s = c.trim();
          if (BOUCHON.test(plierMot(s)) || BOUCHON.test(s)) {
            bouchons.push(no);
            continue;
          }
          /\n./.test(s) && (multiples++, mult.push(no));
          let k = "texte",
            v = s;
          if (/^\d{4}-\d{2}-\d{2}|^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}|\d{4}$/.test(s)) {
            let d = dateEcrite(s);
            d && ((k = "date"), (v = d));
          }
          (k === "texte" &&
            VRAI_NOMBRE.test(s) &&
            !/^0\d/.test(s) &&
            serre(s).length <= 15 &&
            ((k = "nombre"), (v = Number(s.replace(/[ \u00a0\u202f€%]/g, "").replace(",", ".")))),
            K[k]++,
            valeurs.push({ no, k, v, s, ecrit: !0 }));
        } else
          c instanceof Jour
            ? (K.date++, valeurs.push({ no, k: "date", v: c, s: "" }))
            : typeof c == "number"
              ? (K.nombre++, valeurs.push({ no, k: "nombre", v: c, s: String(c) }))
              : (K.bool++, valeurs.push({ no, k: "bool", v: c, s: c ? "oui" : "non" }));
      }
      let n = valeurs.length,
        pris = n + bouchons.length + fautes.length;
      if (!titres[j] && !pris) {
        cols.push(null);
        continue;
      }
      let distincts = new Map();
      for (let x3 of valeurs) {
        let k = x3.k === "date" && x3.v instanceof Jour ? "d" + x3.v.t : x3.s;
        distincts.set(k, (distincts.get(k) || 0) + 1);
      }
      let nature = (TITRES.find(([, re]) => re.test(t)) || [""])[0],
        part = (p) => (n ? valeurs.filter(p).length / n : 0),
        compact = (x3) => serre(x3.s);
      (nature === "date" && K.date < n * 0.2 && n && (nature = ""),
        nature === "montant" && K.nombre < n * 0.5 && (nature = ""),
        nature === "annee" && part((x3) => x3.v >= 1900 && x3.v <= 2200) < 0.6 && (nature = ""),
        nature === "telephone" && part((x3) => /\d{6}/.test(compact(x3))) < 0.5 && (nature = ""),
        nature === "courriel" && part((x3) => x3.s.includes("@")) < 0.5 && (nature = ""),
        !nature &&
          n >= 3 &&
          (part((x3) => x3.s.includes("@") && COURRIEL.test(x3.s)) > 0.7
            ? (nature = "courriel")
            : part((x3) => /^\d{14}$/.test(compact(x3)) && siretValide(compact(x3))) > 0.6
              ? (nature = "siret")
              : part((x3) => nirValide(x3.s)) > 0.5
                ? (nature = "nir")
                : part((x3) => ibanValide(x3.s)) > 0.5
                  ? (nature = "iban")
                  : part((x3) => x3.ecrit && /^0[1-9]\d{8}$/.test(compact(x3))) > 0.7
                    ? (nature = "telephone")
                    : part((x3) => /^\d{7}[A-Za-z]$/.test(compact(x3))) > 0.7
                      ? (nature = "uai")
                      : K.date > n * 0.6
                        ? (nature = "date")
                        : part((x3) => /^(oui|non|o|n|x|vrai|faux|true|false)$/i.test(x3.s)) > 0.9 && distincts.size <= 4
                          ? (nature = "ouinon")
                          : K.nombre > n * 0.6
                            ? (nature = /^(n|no|numero|num|id|identifiant|ref|reference|code)\b/.test(t) ? "code" : "nombre")
                            : n >= 12 && distincts.size <= Math.max(12, n * 0.08)
                              ? (nature = "liste")
                              : valeurs.reduce((s, x3) => s + x3.s.length, 0) / n > 45
                                ? (nature = "libre")
                                : (nature = "texte")));
      let attendue = pris >= N2 * 0.8,
        col = {
          j,
          C: C2,
          titre: titres[j],
          nature: nature || "vide",
          remplies: n,
          vides: vides.length + bouchons.length,
          distincts: distincts.size,
          perso: personnelDe(titres[j], avecPersonnes) || (/^(nir|iban)$/.test(nature) ? (nature === "nir" ? "sensible" : "social") : ""),
          adresses: null,
        };
      (cols.push(col),
        (bilan.cases += N2),
        attendue
          ? ((bilan.attendues += N2),
            (bilan.remplies += n + fautes.length),
            vides.length && signaler("vide", C2, vides.length, vides),
            bouchons.length && signaler("bouchon", C2, bouchons.length, bouchons))
          : pris < N2 * 0.1 && N2 >= 10 && signaler("presquevide", C2, 1, [], { dit: n + " sur " + N2 }),
        fautes.length && signaler("faute", C2, fautes.length, fautes),
        (bilan.verifiables += fautes.length),
        (bilan.fausses += fautes.length));
      let verifier = (regle, bon2) => {
        let faux = valeurs.filter((x3) => !bon2(x3)).map((x3) => x3.no);
        ((bilan.verifiables += n), (bilan.fausses += faux.length), signaler(regle, C2, faux.length, faux));
      };
      if (
        (nature === "siret" || nature === "siren"
          ? verifier("siret", (x3) => siretValide(compact(x3)))
          : nature === "insee"
            ? verifier("insee", (x3) => /^(\d{2}|2[AB])\d{3}$/i.test(compact(x3)))
            : nature === "postal"
              ? verifier("postal", (x3) => /^\d{5}$/.test(compact(x3)))
              : nature === "courriel"
                ? verifier("courriel", (x3) => x3.s.split(/[;,]\s*/).every((y) => !y || COURRIEL.test(y)))
                : nature === "telephone"
                  ? verifier("telephone", (x3) => x3.s.split(/\s*[\/;,]\s*|\n/).every((y) => TEL.test(serre(y).replace(/[()]/g, ""))))
                  : nature === "nir"
                    ? verifier("cle", (x3) => nirValide(x3.s) || /^\d{13}$/.test(compact(x3)))
                    : nature === "iban"
                      ? verifier("cle", (x3) => ibanValide(x3.s))
                      : nature === "uai" && verifier("uai", (x3) => /^\d{7}[A-Za-z]$/.test(compact(x3))),
        K.date)
      ) {
        let naissance = /naissance|\bnee?\b/.test(t),
          d = valeurs.filter((x3) => x3.k === "date"),
          an = (x3) => new Date(x3.v.t).getUTCFullYear(),
          faux = d.filter((x3) => x3.v === "faux" || an(x3) < 1850 || an(x3) > new Date(maintenant).getUTCFullYear() + 60).map((x3) => x3.no);
        if (((bilan.verifiables += d.length), (bilan.fausses += faux.length), signaler("dateimpossible", C2, faux.length, faux), naissance)) {
          let x3 = d.filter((x4) => x4.v !== "faux" && (x4.v.t > maintenant || (maintenant - x4.v.t) / AN2 > 120) && !faux.includes(x4.no)).map((x4) => x4.no);
          ((bilan.fausses += x3.length), signaler("datefuture", C2, x3.length, x3));
        }
      }
      bilan.ecrites += n;
      let incoh = new Set(),
        ajouter2 = (regle, l, plus) => {
          (l.forEach((x3) => incoh.add(x3)), signaler(regle, C2, l.length, l, plus));
        };
      if (/^(nombre|montant|annee)$/.test(nature)) {
        let tx = brut ? [] : valeurs.filter((x3) => x3.k === "nombre" && x3.ecrit).map((x3) => x3.no);
        (ajouter2("nombretexte", tx),
          ajouter2(
            "melange",
            valeurs.filter((x3) => x3.k !== "nombre").map((x3) => x3.no),
          ));
      } else if (nature === "date") {
        let tx = brut ? [] : valeurs.filter((x3) => x3.k === "date" && x3.ecrit && x3.v !== "faux").map((x3) => x3.no);
        ((tx.length < n * 0.9 || !brut) && ajouter2("datetexte", tx),
          ajouter2(
            "melange",
            valeurs.filter((x3) => x3.k !== "date" && !(x3.k === "nombre" && x3.v >= 1900 && x3.v <= 2100)).map((x3) => x3.no),
          ));
      }
      if (/^(liste|texte|ouinon)$/.test(nature) && distincts.size > 1) {
        let familles = new Map();
        for (let [v, k] of distincts) {
          let p = plierMot(v) || v;
          (familles.has(p) || familles.set(p, []), familles.get(p).push([v, k]));
        }
        let rares = new Set(),
          exemples = [];
        for (let g of familles.values())
          g.length > 1 &&
            (g.sort((a, b) => b[1] - a[1]),
            g.slice(1).forEach((x3) => rares.add(x3[0])),
            exemples.length < 3 &&
              exemples.push(
                g
                  .slice(0, 3)
                  .map((x3) => "« " + x3[0].slice(0, 40) + " »")
                  .join(" / "),
              ));
        if (
          (rares.size &&
            ajouter2(
              "graphie",
              valeurs.filter((x3) => rares.has(x3.s)).map((x3) => x3.no),
              col.perso ? {} : { dit: exemples.join(" ; ") },
            ),
          nature === "liste" && familles.size <= 300)
        ) {
          let sur = [...familles].map(([p, g]) => [p, g.reduce((s, x3) => s + x3[1], 0), g]),
            gros = sur.filter((x3) => x3[1] >= 5 && x3[0].length >= 5),
            proches = new Set(),
            ex = [];
          for (let [p, k, g] of sur)
            if (k <= 2 && p.length >= 5 && !/\d/.test(p)) {
              let b = gros.find((y) => y[0] !== p && y[1] >= 5 * k && Math.abs(y[0].length - p.length) < 2 && distance(p, y[0], 1) <= 1);
              b &&
                (g.forEach((x3) => proches.add(x3[0])), ex.length < 3 && ex.push("« " + g[0][0].slice(0, 40) + " » pour « " + b[2][0][0].slice(0, 40) + " »"));
            }
          proches.size &&
            ajouter2(
              "frappe",
              valeurs.filter((x3) => proches.has(x3.s)).map((x3) => x3.no),
              col.perso ? {} : { dit: ex.join(" ; ") },
            );
        }
      }
      if (
        (multiples && nature !== "libre" && multiples > N2 * 0.02 && ajouter2("multiple", mult),
        (bilan.incoherentes += incoh.size),
        /^(nombre|montant)$/.test(nature))
      ) {
        let v = valeurs
          .filter((x3) => x3.k === "nombre")
          .map((x3) => x3.v)
          .sort((a, b) => a - b);
        if (v.length >= 30) {
          let q1 = v[Math.floor(v.length / 4)],
            q3 = v[Math.floor((v.length * 3) / 4)],
            iq = q3 - q1;
          if (iq > 0) {
            let l = valeurs.filter((x3) => x3.k === "nombre" && (x3.v > q3 + 25 * iq || x3.v < q1 - 25 * iq)).map((x3) => x3.no);
            l.length <= Math.max(3, v.length * 0.01) && signaler("eloigne", C2, l.length, l);
          }
        }
      }
      (e >= 0 && (titres[j] ? (FLOU.test(t) && flous.push(C2), vusTitres.has(t) || vusTitres.set(t, []), vusTitres.get(t).push(C2)) : sansTitre.push(C2)),
        (col.valeurs = valeurs));
    }
    let C = cols.filter(Boolean),
      par = (re) => C.find((c) => re.test(plies[c.j]));
    for (let c of C.filter((c2) => c2.nature === "date"))
      for (let [re, a, b] of PAIRE)
        if (re.test(plies[c.j])) {
          let but = plies[c.j].replace(re, b),
            d = C.find((x3) => x3 !== c && x3.nature === "date" && plies[x3.j] === but);
          if (d) {
            let fin2 = new Map(d.valeurs.filter((x3) => x3.v instanceof Jour).map((x3) => [x3.no, x3.v.t])),
              l = c.valeurs.filter((x3) => x3.v instanceof Jour && fin2.has(x3.no) && fin2.get(x3.no) < x3.v.t).map((x3) => x3.no);
            ((bilan.fausses += l.length), signaler("ordre", c.C + " et " + d.C, l.length, l));
          }
        }
    let texteCase = (c) => (c instanceof Jour ? "d" + c.t : c instanceof Faute ? c.e : typeof c == "string" ? c.trim() : c === void 0 ? "" : String(c)),
      vues = new Map(),
      doubles = [];
    for (let [l, no] of corps) {
      let k = l
        .map(texteCase)
        .join("")
        .replace(/\u0001+$/, "");
      vues.has(k) ? doubles.push(no) : vues.set(k, no);
    }
    signaler("doublon", "", doubles.length, doubles);
    let dejaDouble = new Set(doubles),
      repetes = (l, cle) => {
        let m = new Map(),
          r2 = [];
        for (let x3 of l) {
          let k = cle(x3);
          k && (m.has(k) && !dejaDouble.has(x3.no) && r2.push(x3.no), m.set(k, 1));
        }
        return r2;
      },
      unTouches = new Set(doubles);
    for (let c of C)
      if (
        (/^(id|identifiant|matricule|numero|n|no|num|ref|reference|code)\b/.test(plies[c.j]) &&
          !/^(insee|postal|telephone|annee)$/.test(c.nature) &&
          !/\b(rue|voie|canton|commune|service|nature|type|categorie|chapitre|postal)\b/.test(plies[c.j])) ||
        /^(siret|siren|uai|nir)$/.test(c.nature)
      ) {
        let uniques = c.distincts;
        if (c.remplies >= 10 && uniques >= c.remplies * 0.9 && uniques < c.remplies) {
          let l = repetes(c.valeurs, (x3) => serre(x3.s) || (x3.v instanceof Jour ? "" : String(x3.v)));
          (l.forEach((x3) => unTouches.add(x3)), signaler("identifiant", c.C, l.length, l), (c.cle = !0));
        } else c.remplies >= 3 && uniques === c.remplies && (c.cle = !0);
      }
    let nom = par(/^(nom|noms|nom d usage|nom de naissance|nom de famille)$/),
      prenom = par(/^prenoms?$/),
      nais = par(/naissance|^nee? le/),
      complet = par(/^(nom (et )?prenoms?|prenom (et )?nom|agent|beneficiaire|usager)$/);
    if ((nom && prenom) || complet) {
      let m = new Map();
      for (let c of nom && prenom ? [nom, prenom, nais].filter(Boolean) : [complet, nais].filter(Boolean))
        for (let x3 of c.valeurs) m.set(x3.no, (m.get(x3.no) || "") + "|" + (x3.v instanceof Jour ? x3.v.t : plierMot(x3.s)));
      let l = [...m].map(([no, k]) => ({ no, k })),
        d = new Set(l.map((x3) => x3.k)).size;
      if (d >= l.length * 0.85 && d < l.length) {
        let r2 = repetes(l, (x3) => x3.k);
        signaler(
          "homonyme",
          [nom, prenom, complet]
            .filter(Boolean)
            .map((c) => c.C)
            .slice(0, 2)
            .join(" et "),
          r2.length,
          r2,
        );
      }
    }
    (e < 0 && signaler("entete", "", 1),
      e > 0 && signaler("avant", "", e, f.nos.slice(0, e)),
      signaler("sanstitre", sansTitre.join(", "), sansTitre.length),
      signaler("titreflou", flous.join(", "), flous.length));
    let td2 = [...vusTitres.values()].filter((x3) => x3.length > 1).flat();
    (signaler("titredouble", td2.join(", "), td2.length),
      signaler("fusion", "", f.fusions),
      signaler("trou", "", Math.min(trous, 9999)),
      signaler("total", "", totaux.length, totaux));
    let pc = (faux, sur) => (sur ? Math.max(0, Math.floor(100 * (1 - faux / sur) + (faux ? 0 : 0.5))) : null),
      dates = C.filter((c) => c.nature === "date" && !/naissance|\bnee?\b/.test(plies[c.j])).flatMap((c) =>
        c.valeurs.filter((x3) => x3.v instanceof Jour && x3.v.t <= maintenant && x3.v.t > Date.UTC(1990, 0, 1)).map((x3) => x3.v.t),
      ),
      org = C.find((c) => c.nature === "siret") || C.find((c) => c.nature === "siren") || C.find((c) => c.nature === "uai"),
      r = {
        feuille: f.nom,
        lignes: N2,
        colonnes: C.length,
        premiere: e >= 0 ? f.nos[e] : 0,
        formules: f.formules,
        coupee: !!f.coupee,
        masquee: f.masquee,
        anomalies: anomalies.sort((a, b) => b.poids - a.poids || b.n - a.n),
        criteres: {
          complet: pc(bilan.attendues - bilan.remplies, bilan.attendues),
          juste: pc(bilan.fausses, bilan.verifiables),
          coherent: pc(bilan.incoherentes, bilan.ecrites),
          unique: pc(unTouches.size, N2),
          clair: e < 0 ? 0 : pc(new Set([...sansTitre, ...flous, ...td2]).size, C.length),
        },
        bilan: { ...bilan, doubles: unTouches.size, titres: new Set([...sansTitre, ...flous, ...td2]).size, sansEntete: e < 0 },
        recent: dates.length ? dates.reduce((a, b) => Math.max(a, b)) : 0,
        empreintes: org ? empreintes(org) : null,
        cols: C.map(({ valeurs, adresses, ...c }) => c),
      },
      perso2 = C.map((c) => c.perso);
    return (
      (r.objet =
        objetDe(f.nom) ||
        (perso2.includes("identite") && perso2.some((p) => /^(sensible|social)$/.test(p))
          ? "Usagers et bénéficiaires"
          : objetDe(titres.find(Boolean) || "") || (org ? "Organismes" : ""))),
      r
    );
  }
  var TAILLE = 256;
  function hacher(t) {
    let h = 2166136261;
    for (let i2 = 0; i2 < t.length; i2++) h = Math.imul(h ^ t.charCodeAt(i2), 16777619);
    return ((h ^= h >>> 16), (h = Math.imul(h, 2146121005)), (h ^= h >>> 15), (h = Math.imul(h, 695872825)), (h ^ (h >>> 16)) >>> 0);
  }
  function empreintes(c) {
    let uai = c.nature === "uai",
      s = new Set(
        c.valeurs
          .map((x3) => serre(x3.s).toUpperCase())
          .filter((x3) => (uai ? /^\d{7}[A-Z]$/.test(x3) : siretValide(x3)))
          .map((x3) => (uai ? x3 : x3.slice(0, 9))),
      );
    return s.size < 5
      ? null
      : {
          cle: uai ? "uai" : "siren",
          n: s.size,
          h: [...s]
            .map(hacher)
            .sort((a, b) => a - b)
            .slice(0, TAILLE),
        };
  }
  function recouvrement(a, b) {
    if (!a || !b || a.cle !== b.cle) return 0;
    let A = new Set(a.h),
      B = new Set(b.h);
    if (a.n <= a.h.length && b.n <= b.h.length) return a.h.filter((x3) => B.has(x3)).length / Math.min(a.n, b.n);
    let k = Math.min(TAILLE, a.h.length, b.h.length),
      u = [...new Set([...a.h, ...b.h])].sort((x3, y) => x3 - y).slice(0, k),
      j = u.filter((x3) => A.has(x3) && B.has(x3)).length / u.length;
    return Math.min(1, (j * (a.n + b.n)) / (1 + j) / Math.min(a.n, b.n));
  }
  var OBJETS = [
    ["Associations", /\bassociations?\b|\bclubs?\b/g],
    ["Communes", /\bcommunes?\b|\bepci\b|\bintercommunalites?\b|\bmairies?\b/g],
    ["Agents", /\bagents?\b|\bmatricules?\b|\bconges?\b|\bpostes?\b|\beffectifs?\b|\bagents recenses\b/g],
    ["Usagers et bénéficiaires", /\busagers?\b|\bbeneficiaires?\b|\ballocataires?\b|\bfoyers?\b|\brsa\b|\bapa\b|\bpch\b/g],
    ["Enfants", /\benfants?\b|\bassistants? familia\w*\b|\bplacements?\b/g],
    ["Collèges et élèves", /\bcolleges?\b|\beleves?\b|\buai\b|\bscolaires?\b/g],
    ["Bâtiments", /\bbatiments?\b|\bsites?\b|\blocaux\b|\bsurfaces?\b/g],
    ["Véhicules", /\bvehicules?\b|\bimmatriculations?\b|\bkilometrages?\b/g],
    ["Routes et ouvrages", /\broutes?\b|\bouvrages?\b|\bponts?\b|\bpr debut\b/g],
    ["Marchés et fournisseurs", /\bmarches?\b|\bfournisseurs?\b|\btitulaires?\b|\blots?\b|\bcommandes?\b/g],
    ["Subventions", /\bsubventions?\b|\baides?\b|\baccordees?\b/g],
    ["Budget et factures", /\bfactures?\b|\bbudgets?\b|\bdepenses?\b|\bmandats?\b|\bimputations?\b|\bchapitres?\b/g],
    ["Contacts", /\bcontacts?\b|\bannuaires?\b|\bcoordonnees\b/g],
    ["Conventions", /\bconventions?\b|\bavenants?\b/g],
    ["Matériel", /\bmateriels?\b|\binventaires?\b|\bstocks?\b|\bequipements?\b/g],
    ["Interventions", /\binterventions?\b|\btickets?\b|\bpannes?\b/g],
    ["Logements", /\blogements?\b|\bbailleurs?\b/g],
  ];
  function objetDe(texte) {
    let t = plierMot(texte),
      m = ["", 0];
    for (let [n, re] of OBJETS) {
      let k = (t.match(re) || []).length;
      k > m[1] && (m = [n, k]);
    }
    return m[0];
  }
  function analyserClasseur(nom, classeur, options = {}) {
    let feuilles = [],
      sans = [];
    for (let f of classeur.feuilles) {
      let r = analyserFeuille(f, { brut: classeur.brut, ...options });
      if (r) {
        let parNom = objetDe(nom + " " + f.nom);
        (parNom && (r.objet = parNom), feuilles.push(r));
      } else f.lignes.length && sans.push(f.nom);
    }
    let masquees = classeur.feuilles.filter((f) => f.masquee && f.lignes.length).length,
      generales = [],
      ajouter2 = (regle, n) => {
        n && generales.push({ regle, critere: REGLES[regle][0], poids: REGLES[regle][1], col: "", n, adr: [] });
      };
    return (ajouter2("masquee", masquees), ajouter2("externe", classeur.externes || 0), { feuilles, sans, generales });
  }
  function reunir(feuilles) {
    let t = { attendues: 0, remplies: 0, verifiables: 0, fausses: 0, ecrites: 0, incoherentes: 0, doubles: 0, titres: 0, lignes: 0, colonnes: 0 };
    for (let f of feuilles) {
      for (let k of ["attendues", "remplies", "verifiables", "fausses", "ecrites", "incoherentes", "doubles"]) t[k] += f.bilan[k] || 0;
      ((t.titres += f.bilan.sansEntete ? f.colonnes : f.bilan.titres), (t.lignes += f.lignes), (t.colonnes += f.colonnes));
    }
    let pc = (faux, sur) => (sur ? Math.max(0, Math.floor(100 * (1 - faux / sur) + (faux ? 0 : 0.5))) : null);
    return {
      ...t,
      criteres: {
        complet: pc(t.attendues - t.remplies, t.attendues),
        juste: pc(t.fausses, t.verifiables),
        coherent: pc(t.incoherentes, t.ecrites),
        unique: pc(t.doubles, t.lignes),
        clair: pc(t.titres, t.colonnes),
      },
    };
  }
  var NATURES_COLONNE = {
      nir: "n° de sécurité sociale",
      iban: "IBAN",
      siret: "SIRET",
      siren: "SIREN",
      uai: "code établissement",
      courriel: "adresse électronique",
      telephone: "téléphone",
      insee: "code INSEE",
      postal: "code postal",
      date: "date",
      annee: "année",
      montant: "montant",
      nombre: "nombre",
      code: "code ou numéro",
      ouinon: "oui / non",
      liste: "liste de choix",
      texte: "texte court",
      libre: "texte libre",
      vide: "vide",
    },
    PERSO_NOMS = { sensible: "Sensible", social: "Situation sociale ou financière", identite: "Identité", coordonnees: "Coordonnées" };
  var ANCIENS2 = /^(doc|dot|xls|xlt|ppt|pps|pub|mdb|wps|wpd|sxw|sxc|pst)$/,
    LONG2 = 200,
    nb = (n) => n.toLocaleString("fr-FR"),
    cases = (x3) => {
      let n = x3.reduce((s, y) => s + y.n, 0);
      return nb(n) + (n > 1 ? " cases ou lignes" : " case ou ligne");
    },
    poids = (l) => l.reduce((s, f) => s + (f.o || 0), 0),
    ici = (f) => f.dossiers.join(" › ") || "À la racine";
  function grouper(l, cle, titre2, note2, par = "n") {
    let m = new Map();
    for (let f of l) {
      let k = cle(f);
      (m.has(k) || m.set(k, []), m.get(k).push(f));
    }
    return [...m.entries()]
      .map(([k, x3]) => ({ titre: titre2(k, x3), note: note2 ? note2(k, x3) : "", fichiers: x3, o: poids(x3) }))
      .sort((a, b) => (par === "o" ? b.o - a.o : b.fichiers.length - a.fichiers.length || b.o - a.o));
  }
  var NIVEAUX = [
    [3, "À traiter d’abord"],
    [2, "À nettoyer"],
    [1, "À organiser"],
  ];
  function constats({ A, l = [], tableaux: tableaux2 = [], paires = [], droits = null }) {
    let sortie = [],
      bons = [],
      vrais = l.filter((f) => !/^(technique|logiciel)$/.test(f.genre)),
      ajouter2 = (cle, niveau, n, [un, des, bon2], plus) => {
        n ? sortie.push({ cle, niveau, n, dit: n > 1 ? des : un, ...plus }) : bon2 && bons.push(bon2);
      },
      dossierDe = (x3) => grouper(x3, ici, (k) => k);
    droits &&
      ajouter2(
        "droits",
        3,
        droits.ecriture + droits.lecture,
        ["dossier est ouvert à toute l’organisation", "dossiers sont ouverts à toute l’organisation", "Aucun dossier ouvert à toute l’organisation."],
        {
          genre: "texte",
          sens: "Tout le monde peut y entrer, y compris les personnes de passage. Un dossier ouvert peut être voulu ; ouvert par oubli, il expose.",
          faire: "Vérifier avec la DSI, en commençant par ceux qui contiennent des données de personnes.",
          texte:
            "Lisibles par tous : " +
            nb(droits.lecture) +
            ". Modifiables par tous : " +
            nb(droits.ecriture) +
            ". Droits donnés à des comptes supprimés : " +
            nb(droits.orphelins) +
            "." +
            (droits.ouverts.length
              ? " À regarder d’abord : " +
                droits.ouverts
                  .slice(0, 30)
                  .map((d) => "« " + d + " »")
                  .join(", ") +
                (droits.ouverts.length > 30 ? "…" : ".")
              : ""),
        },
      );
    let sensibles2 = tableaux2.filter((x3) => x3.t.perso.some((p) => /^(sensible|social)$/.test(p)));
    ajouter2(
      "sensibles",
      3,
      sensibles2.length,
      [
        "tableau contient des données sensibles",
        "tableaux contiennent des données sensibles",
        tableaux2.length ? "Aucun tableau ne semble contenir de données sensibles." : "",
      ],
      {
        genre: "colonnes",
        tableaux: sensibles2.map((x3) => ({
          ...x3,
          colonnes: x3.t.cols.filter((c) => /^(sensible|social)$/.test(c.perso)).map((c) => c.titre + " (" + PERSO_NOMS[c.perso].toLowerCase() + ")"),
        })),
        sens: "Santé, handicap, ressources, prestations : la loi demande une protection renforcée. Une copie oubliée dans un dossier partagé suffit pour un incident.",
        faire: "Vérifier qui peut ouvrir ces fichiers, et si chacun est encore utile. En parler au délégué à la protection des données.",
      },
    );
    let pieces = vrais.filter((f) => f.sensible);
    ajouter2(
      "pieces",
      3,
      pieces.length,
      ["pièce personnelle, d’après son nom", "pièces personnelles, d’après leur nom", l.length ? "Aucun nom de fichier n’évoque une pièce personnelle." : ""],
      {
        genre: "fichiers",
        groupes: dossierDe(pieces),
        o: poids(pieces),
        sens: "CV, RIB, bulletins de paie, pièces d’identité, certificats : leur place est rarement dans un dossier partagé.",
        faire: "Les déplacer vers un espace réservé, ou les supprimer s’ils ne servent plus.",
      },
    );
    /* RG-94 : le nom d'un dossier annonce ce qu'il contient */
    let gardes = new Map();
    for (let f of vrais) {
      let k = f.dossiers.findIndex((d) => A_PROTEGER.test(plierMot(d)));
      if (k < 0) continue;
      let c = f.dossiers.slice(0, k + 1).join("/");
      gardes.has(c) || gardes.set(c, { chemin: c, titre: f.dossiers[k], note: raisonDeProteger(f.dossiers[k]) + (k ? " Dans : " + f.dossiers.slice(0, k).join(" › ") : ""), fichiers: [], o: 0 });
      let g = gardes.get(c);
      (g.fichiers.push(f), (g.o += f.o || 0));
    }
    let gardes2 = [...gardes.values()].sort((a, b) => b.fichiers.length - a.fichiers.length);
    ajouter2("dossiers", 3, gardes2.length, ["dossier à protéger, d’après son nom", "dossiers à protéger, d’après leur nom"], {
      genre: "fichiers",
      groupes: gardes2,
      o: gardes2.reduce((a, g) => a + g.o, 0),
      sens: "Leur nom annonce des données de personnes, ou des informations sur la sécurité des lieux. Placés dans un partage, ils sont peut-être ouverts à plus de monde qu’il ne faut.",
      faire: "Demander à la DSI qui peut les ouvrir, et réduire la liste si besoin. À faire avant tout rangement.",
    });
    let contraires = paires.filter((p) => p.touches);
    ajouter2(
      "contraires",
      3,
      contraires.length,
      [
        "liste existe en double et se contredit",
        "listes existent en double et se contredisent",
        paires.length || tableaux2.length < 2 ? "" : "Aucune liste d’organismes tenue deux fois.",
      ],
      {
        genre: "paires",
        paires: contraires,
        sens: "Les mêmes organismes sont tenus dans deux tableaux, avec des informations différentes. Selon le tableau ouvert, la réponse change.",
        faire: "Choisir le tableau qui fait foi, corriger, puis retirer l’autre.",
      },
    );
    let parRegle = (p) =>
        tableaux2
          .map((x3) => ({
            ...x3,
            defauts: [
              ...x3.r.generales.map((a) => ({ ...a, feuille: "" })),
              ...x3.r.feuilles.flatMap((f) => f.anomalies.map((a) => ({ ...a, feuille: x3.r.feuilles.length > 1 ? f.feuille : "" }))),
            ].filter((a) => p(REGLES[a.regle][1])),
          }))
          .filter((x3) => x3.defauts.length)
          .map((x3) => ({ ...x3, n: x3.defauts.reduce((s, a) => s + a.n, 0) }))
          .sort((a, b) => b.n - a.n),
      faux = parRegle((p) => p === 3),
      gene = parRegle((p) => p === 2);
    ajouter2(
      "erreurs",
      3,
      faux.length,
      ["tableau donne des résultats faux", "tableaux donnent des résultats faux", tableaux2.length ? "Aucun défaut qui fausse les totaux ou les tris." : ""],
      {
        genre: "tableaux",
        tableaux: faux,
        precision: cases(faux) + " à corriger",
        sens: "Dates impossibles, doublons, nombres enregistrés comme du texte, formules cassées : un total ou un tri fait sur ces tableaux est faux, sans que rien ne le montre.",
        faire: "Corriger les cases indiquées, à la source. La liste complète donne l’adresse de chacune, jamais son contenu.",
      },
    );
    let copies = l.filter((f) => f.genre === "copie"),
      versions = l.filter((f) => /^versionc?$/.test(f.genre)),
      garde = (k, x3) => {
        let ou = [...new Set(x3.map(ici))];
        return ou.length === 1 && ou[0] === ici(l[k])
          ? "Dans le même dossier : " + ou[0]
          : "Gardé : " + ici(l[k]) + ". En trop : " + ou.slice(0, 2).join(" ; ") + (ou.length > 2 ? "…" : "");
      };
    (ajouter2("copies", 2, copies.length, ["copie exacte", "copies exactes", l.length ? "Aucune copie exacte." : ""], {
      genre: "fichiers",
      groupes: grouper(
        copies,
        (f) => f.garde,
        (k) => l[k].nom,
        garde,
        "o",
      ),
      o: poids(copies),
      nettoyer: !0,
      sens: "Le même contenu, à plusieurs endroits. Dès qu’une copie est modifiée, plus personne ne sait laquelle est la bonne.",
      faire: "Garder un seul exemplaire. Prévenir l’informatique avant de supprimer : une sauvegarde rattrape une erreur.",
    }),
      ajouter2("versions", 2, versions.length, ["ancienne version", "anciennes versions", l.length ? "Aucune ancienne version repérée." : ""], {
        genre: "fichiers",
        groupes: grouper(
          versions,
          (f) => f.garde,
          (k) => l[k].nom,
          garde,
        ),
        o: poids(versions),
        nettoyer: !0,
        sens: "« V2 », « def », « def final » : un jour, quelqu’un répond avec la mauvaise.",
        faire: "Vérifier que la version gardée est la bonne, puis retirer les autres.",
      }));
    let echus = l.filter((f) => /^(visa|trier|verser)$/.test(f.quoi));
    ajouter2(
      "echus",
      2,
      echus.length,
      [
        "fichier a dépassé sa durée de conservation",
        "fichiers ont dépassé leur durée de conservation",
        l.length && !A.incertain ? "Aucune durée de conservation dépassée." : "",
      ],
      {
        genre: "fichiers",
        groupes: grouper(
          echus,
          (f) => f.type.nom,
          (k) => k,
          (k, x3) =>
            x3[0].type.ans +
            (x3[0].type.ans > 1 ? " ans" : " an") +
            ", puis " +
            { visa: "suppression après visa des Archives", trier: "tri avec les Archives", verser: "versement aux Archives" }[x3[0].quoi] +
            ". " +
            reference(x3[0].type),
        ),
        o: poids(echus),
        nettoyer: !0,
        sens: "Les textes fixent combien de temps garder chaque type de document. Au-delà, le garder est un risque, et le supprimer sans visa est interdit.",
        faire: "Préparer le bordereau, le faire viser par les Archives, puis seulement supprimer.",
      },
    );
    let scans = vrais.filter((f) => f.scan === "scan");
    (ajouter2("scans", 2, scans.length, ["PDF est une image", "PDF sont des images"], {
      genre: "fichiers",
      groupes: dossierDe(scans),
      o: poids(scans),
      sens: "Un scan n’a pas de texte : la recherche de Windows ne peut pas le lire. Pour elle, il n’existe pas.",
      faire: "Régler les copieurs sur « PDF avec texte » pour la suite. Reconnaître le texte de ceux qui servent encore.",
    }),
      ajouter2("harmoniser", 2, gene.length, ["tableau a des cases à harmoniser", "tableaux ont des cases à harmoniser"], {
        genre: "tableaux",
        tableaux: gene,
        precision: cases(gene),
        sens: "Cases vides, même valeur écrite de trois façons, cellules fusionnées : les filtres et les croisements en oublient une partie.",
        faire: "Passer aux listes déroulantes et aux vraies dates. Une ligne de titres, puis une ligne par élément.",
      }));
    /* RG-95 : vingt classeurs aux mêmes colonnes sont une seule table, coupée en vingt */
    let series = new Map(),
      parChemin = new Map(l.map((f) => [f.c, f]));
    for (let x3 of tableaux2) {
      let f = parChemin.get(x3.chemin),
        c = [...new Set(x3.t.cols.map((y) => plierMot(y.titre || "")).filter(Boolean))].sort();
      if (!f || c.length < 3 || /^(copie|version|versionc)$/.test(f.genre)) continue;
      let k = c.join("|");
      series.has(k) || series.set(k, { t: x3.t, fichiers: [] });
      series.get(k).fichiers.push(f);
    }
    let suites = [...series.values()].filter((x3) => x3.fichiers.length > 2).sort((a, b) => b.fichiers.length - a.fichiers.length),
      enSerie = suites.reduce((a, x3) => a + x3.fichiers.length, 0);
    ajouter2("serie", 2, enSerie, ["", "tableaux ont les mêmes colonnes"], {
      genre: "fichiers",
      precision: suites.length > 1 ? pluriel(suites.length, "série", "séries") : "une seule table suffirait",
      groupes: suites.map((x3) => ({
        titre: "Colonnes : " + [...new Set(x3.t.cols.map((y) => String(y.titre || "").trim()).filter(Boolean))].slice(0, 5).join(", "),
        note: "Une seule table suffirait, avec une colonne de plus : le site, le lot ou l’année.",
        fichiers: x3.fichiers,
        o: poids(x3.fichiers),
      })),
      o: enSerie ? suites.reduce((a, x3) => a + poids(x3.fichiers), 0) : 0,
      sens: "La même table, coupée en plusieurs fichiers. Pour une réponse d’ensemble, il faut tous les ouvrir.",
      faire: "Les réunir en une seule table, dans Grist par exemple. La colonne ajoutée dit d’où vient chaque ligne.",
    });
    let memes = paires.filter((p) => !p.touches);
    ajouter2("memes", 2, memes.length, ["liste est tenue à deux endroits", "listes sont tenues à deux endroits"], {
      genre: "paires",
      paires: memes,
      sens: "Les mêmes organismes, saisis deux fois. Le travail est double, et les deux listes finiront par se contredire.",
      faire: "Désigner celle qui fait foi, et faire pointer l’autre dessus.",
    });
    let proteges = vrais.filter((f) => f.scan === "protege");
    ajouter2("proteges", 2, proteges.length, ["fichier est fermé par un mot de passe", "fichiers sont fermés par un mot de passe"], {
      genre: "fichiers",
      groupes: dossierDe(proteges),
      o: poids(proteges),
      sens: "Le jour où la personne qui connaît le mot de passe s’en va, le fichier est perdu.",
      faire: "Confier le mot de passe au coffre du service, ou l’enlever et régler les droits du dossier.",
    });
    let decider2 = l.filter((f) => f.quoi === "decider" && f.genre !== "versionc"),
      RAISONS = {
        reference: "Modèles et règles anciens : toujours en vigueur ?",
        ancien: "Rien de modifié depuis longtemps, type non reconnu",
        evenement: "La durée part d’un événement à préciser",
        personnes: "Dossiers de personnes : à voir avec le service",
      };
    ajouter2("decider", 1, decider2.length, ["fichier dont le sort reste à décider", "fichiers dont le sort reste à décider"], {
      genre: "fichiers",
      groupes:
        new Set(decider2.map((f) => f.genre)).size > 1
          ? grouper(
              decider2,
              (f) => f.genre,
              (k) => RAISONS[k] || "Autres",
            )
          : grouper(
              decider2,
              (f) => f.dossiers[0] || "À la racine",
              (k) => k,
              () => RAISONS[decider2[0].genre] || "",
              "o",
            ),
      o: poids(decider2),
      nettoyer: !0,
      sens: "L’outil ne sait pas s’il faut les garder, et sans doute plus personne non plus.",
      faire: "Les passer en revue avec le service, en commençant par les plus lourds.",
    });
    let flous = vrais.filter((f) => nomPeuClair(f.n));
    ajouter2(
      "noms",
      1,
      flous.length,
      ["nom de fichier ne dit rien", "noms de fichiers ne disent rien", l.length ? "Les noms des fichiers disent leur contenu." : ""],
      {
        genre: "fichiers",
        groupes: dossierDe(flous),
        o: poids(flous),
        sens: "« Document1 », « scan0042 », « divers » : il faut ouvrir chaque fichier pour savoir ce que c’est.",
        faire: "Renommer ceux qui servent : date, objet, version.",
      },
    );
    let places = vrais.filter((f) => !f.dossiers.length || f.dossiers.some(dossierVague));
    ajouter2("places", 1, places.length, ["fichier est posé en vrac", "fichiers sont posés en vrac", l.length ? "Aucun fichier en vrac." : ""], {
      genre: "fichiers",
      groupes: dossierDe(places),
      o: poids(places),
      sens: "À la racine, dans « Divers », « Nouveau dossier » ou « À trier » : personne n’ira les chercher là.",
      faire: "Vider ces dossiers une fois, puis les fermer.",
    });
    let profonds = vrais.filter((f) => f.dossiers.length > 6 || f.c.length > LONG2);
    ajouter2("longs", 1, profonds.length, ["fichier est rangé trop profond", "fichiers sont rangés trop profond"], {
      genre: "fichiers",
      groupes: dossierDe(profonds),
      o: poids(profonds),
      sens: "Plus de six sous-dossiers, ou un emplacement si long que Windows peut refuser de l’ouvrir.",
      faire: "Raccourcir les noms de dossiers et supprimer des niveaux.",
    });
    let vieux = vrais.filter((f) => ANCIENS2.test(f.e));
    ajouter2("formats", 1, vieux.length, ["fichier est dans un format ancien", "fichiers sont dans un format ancien"], {
      genre: "fichiers",
      groupes: grouper(
        vieux,
        (f) => f.e,
        (k) => "Fichiers « ." + k + " »",
      ),
      o: poids(vieux),
      sens: "Les logiciels récents les ouvrent de moins en moins bien.",
      faire: "Enregistrer au format actuel ceux qui se conservent.",
    });
    let tech = l.filter((f) => f.genre === "technique");
    (ajouter2("techniques", 1, tech.length, ["fichier vide ou technique", "fichiers vides ou techniques"], {
      genre: "fichiers",
      groupes: grouper(
        tech,
        (f) => f.raison,
        (k) => k,
      ),
      o: poids(tech),
      nettoyer: !0,
      sens: "Des restes laissés par Word, Windows ou un téléchargement interrompu.",
      faire: "Les supprimer, documents fermés.",
    }),
      A &&
        A.masse &&
        ajouter2("dates", 1, A.masse.part, ["", "% des fichiers portent la même date"], {
          genre: "texte",
          sens: "La date de Windows, le " + A.masse.jour + ", est sans doute celle d’une copie de serveur. Elle ne dit plus rien de l’âge des documents.",
          faire: "Lors d’un prochain déménagement de serveur, demander à la DSI de conserver les dates.",
          texte:
            "L’outil lit la date enregistrée dans chaque document quand elle existe : " +
            nb(A.internes) +
            " sur " +
            nb(A.vrais) +
            "." +
            (A.incertain ? " Ce n’est pas assez pour juger des durées de conservation." : ""),
        }));
    let ia =
      A && l.length
        ? [
            ...pretPourIA(A).map((x3) => (x3.nom === "Aucune pièce personnelle à portée" ? { ...x3, nom: "Aucune pièce personnelle, d’après les noms" } : x3)),
            {
              nom: "Des documents dont le texte se lit",
              ok: !scans.length,
              reste: scans.length ? nb(scans.length) + (scans.length > 1 ? " PDF sont des images." : " PDF est une image.") : "",
            },
            ...(tableaux2.length
              ? [
                  {
                    nom: "Des tableaux justes",
                    ok: !faux.length,
                    reste: faux.length
                      ? nb(faux.length) + (faux.length > 1 ? " tableaux donnent des résultats faux." : " tableau donne des résultats faux.")
                      : "",
                  },
                  {
                    nom: "Une seule liste par sujet",
                    ok: !paires.length,
                    reste: paires.length ? nb(paires.length) + (paires.length > 1 ? " listes tenues en double." : " liste tenue en double.") : "",
                  },
                ]
              : []),
            {
              nom: "Un sort décidé pour chaque fichier",
              ok: decider2.length <= vrais.length * 0.05,
              reste: decider2.length > vrais.length * 0.05 ? nb(decider2.length) + " fichiers dont personne ne sait s’il faut les garder." : "",
            },
            ...(A.masse && !A.incertain
              ? [{ nom: "Des dates auxquelles se fier", ok: !1, reste: nb(A.masse.part) + " % des fichiers portent la date d’une copie de serveur." }]
              : []),
            { nom: "Des droits d’accès justes", ok: null, reste: "À vérifier avec la DSI : l’IA lira tout ce que la personne peut ouvrir." },
            { nom: "L’accord du délégué à la protection des données", ok: null, reste: "À demander avant tout branchement." },
          ]
        : [];
    return (sortie.sort((a, b) => b.niveau - a.niveau), { liste: sortie, bons, ia });
  }
  function parts(l) {
    l = l.filter((f) => f.genre !== "logiciel");
    let n = (q) => l.filter(q).length,
      trop = n((f) => f.quoi === "libre" || f.genre === "versionc"),
      echu = n((f) => /^(visa|trier|verser)$/.test(f.quoi)),
      decider2 = n((f) => f.quoi === "decider" && f.genre !== "versionc");
    return [
      ["trop", "En trop", trop],
      ["echu", "Durée dépassée", echu],
      ["decider", "À décider", decider2],
      ["garder", "À garder", l.length - trop - echu - decider2],
    ].filter((x3) => x3[2]);
  }
  var resume = (l, tableaux2, C) => {
    l = l.filter((f) => f.genre !== "logiciel");
    let trop = l.filter((f) => f.quoi === "libre"),
      graves = C.liste.filter((c) => c.niveau === 3).length;
    return (
      [
        l.length && nb(l.length) + (l.length > 1 ? " fichiers" : " fichier") + ", " + volume(poids(l)),
        tableaux2.length && nb(tableaux2.length) + (tableaux2.length > 1 ? " tableaux lus" : " tableau lu"),
      ]
        .filter(Boolean)
        .join(". ") +
      "." +
      (trop.length > l.length * 0.02 ? " Un fichier sur " + Math.max(2, Math.round(l.length / trop.length)) + " est en trop." : "")
    );
  };
  var serre2 = (v) =>
      String(v)
        .replace(/[\s.\-\u00a0\u202f]/g, "")
        .toUpperCase(),
    PAREILS = [
      ["nom", /^(nom|noms|denomination|raison sociale|libelle|association|organisme|structure|entreprise|etablissement|nom d(e|u) .*)$/],
      ["courriel", /\b(mail|courriel|email|messagerie)\b/],
      ["telephone", /\b(tel|telephone|portable|mobile)\b/],
      ["postal", /\b(code postal|cp)\b/],
      ["commune", /^(commune|ville|localite)$/],
      ["adresse", /^(adresse|adresse postale|rue|voie)$/],
    ],
    sens = (c) => (PAREILS.find(([, re]) => re.test(plierMot(c.titre))) || [plierMot(c.titre)])[0],
    valeur = (v, quoi) => {
      if (v === "" || v === null || v === void 0 || v instanceof Faute) return "";
      if (v instanceof Jour) return "d" + v.t;
      let s = String(v).trim();
      return /^\?+$|^n\/?c$|^-+$/i.test(s)
        ? ""
        : quoi === "telephone" || quoi === "postal"
          ? s
              .replace(/\D/g, "")
              .replace(/^33(?=\d{9}$)/, "0")
              .replace(/^(?=\d{9}$)/, "0")
              .replace(/^(?=\d{4}$)/, quoi === "postal" ? "0" : "")
          : quoi === "courriel"
            ? s.toLowerCase()
            : typeof v == "number"
              ? String(v)
              : plierMot(s);
    };
  function listesDe(chemin, classeur, r) {
    return r.feuilles
      .map((f) => {
        let cle = f.cols.find((c) => c.nature === "siret") || f.cols.find((c) => c.nature === "siren") || f.cols.find((c) => c.nature === "uai"),
          x3 = cle && classeur.feuilles.find((y) => y.nom === f.feuille);
        if (!x3) return null;
        let j = rangColonne(cle.C),
          uai = cle.nature === "uai",
          cols = f.cols
            .filter((c) => c !== cle && c.titre && !/^(siret|siren|uai|nir|iban)$/.test(c.nature))
            .map((c) => ({ j: rangColonne(c.C), C: c.C, titre: c.titre, sens: sens(c) })),
          lignes = new Map(),
          n = 0;
        return (
          x3.lignes.forEach((l, i2) => {
            if (x3.nos[i2] <= f.premiere) return;
            let k = serre2(l[j] === void 0 ? "" : l[j]),
              id = uai ? (/^\d{7}[A-Z]$/.test(k) ? k : "") : siretValide(k) ? k.slice(0, 9) : "";
            id && (n++, lignes.has(id) || lignes.set(id, { no: x3.nos[i2], v: cols.map((c) => valeur(l[c.j], c.sens)) }));
          }),
          lignes.size < 5
            ? null
            : { chemin, nom: chemin.split("/").pop(), feuille: f.feuille, cle: uai ? "uai" : "siren", cols, lignes, unique: lignes.size >= n * 0.9 }
        );
      })
      .filter(Boolean);
  }
  function rapprocher(listes) {
    let l = [];
    for (let i2 = 0; i2 < listes.length; i2++)
      for (let k = i2 + 1; k < listes.length; k++) {
        let a = listes[i2],
          b = listes[k];
        if (a.cle !== b.cle || (a.chemin === b.chemin && a.feuille === b.feuille)) continue;
        let communs = [...a.lignes.keys()].filter((x3) => b.lignes.has(x3)),
          part = communs.length / Math.min(a.lignes.size, b.lignes.size);
        if (communs.length < 5 || part < 0.2) continue;
        let ecarts = [],
          touches = new Set();
        if (a.unique && b.unique)
          for (let [p, c] of a.cols.entries()) {
            let q = b.cols.findIndex((d) => d.sens === c.sens);
            if (q < 0) continue;
            let x3 = communs.filter((id) => {
              let u = a.lignes.get(id).v[p],
                v = b.lignes.get(id).v[q];
              return u && v && u !== v;
            });
            !x3.length ||
              x3.length > communs.length * 0.9 ||
              (x3.forEach((id) => touches.add(id)),
              ecarts.push({
                titre: c.titre,
                titreB: b.cols[q].titre,
                n: x3.length,
                lignes: x3.map((id) => [a.lignes.get(id).no, b.lignes.get(id).no]),
                C: c.C,
                D: b.cols[q].C,
              }));
          }
        l.push({
          a: { chemin: a.chemin, nom: a.nom, feuille: a.feuille, n: a.lignes.size },
          b: { chemin: b.chemin, nom: b.nom, feuille: b.feuille, n: b.lignes.size },
          communs: communs.length,
          part,
          ecarts: ecarts.sort((x3, y) => y.n - x3.n),
          touches: touches.size,
          comparables: a.unique && b.unique,
        });
      }
    return l.sort((x3, y) => y.touches - x3.touches || y.communs - x3.communs);
  }
  var latin2 = (o) => new TextDecoder("latin1").decode(o);
  function natureDe(ext, o) {
    if (ext !== "pdf")
      return /^(docx|docm|xlsx|xlsm|pptx)$/.test(ext) && o[0] === 208 && o[1] === 207 && latin2(o.subarray(0, 6e4)).includes("E\0n\0c\0r\0y\0p\0t\0e\0d")
        ? "protege"
        : "";
    let t = latin2(o);
    if (!t.startsWith("%PDF") || /\/Encrypt\b/.test(t) || /\/Font\b/.test(t)) return "";
    let re = /\/ObjStm\b/g,
      m,
      n = 0,
      images = /\/Subtype\s*\/Image\b/.test(t);
    for (; (m = re.exec(t)) && n++ < 60;) {
      let s = t.indexOf("stream", m.index);
      if (s < 0) break;
      let d = s + 6;
      (t[d] === "\r" && d++,
        t[d] ===
          `
` && d++);
      let f = t.indexOf("endstream", d);
      if (f < 0) break;
      try {
        let x3 = latin2(unzlibSync(o.subarray(d, f)));
        if (/\/Font\b/.test(x3)) return "";
        /\/Subtype\s*\/Image\b/.test(x3) && (images = !0);
      } catch {
        return "";
      }
      re.lastIndex = f;
    }
    return images ? "scan" : "";
  }
  var MAX_DEPLIE2 = 4e8,
    MAX_LIGNES = 2e5,
    MAX_COLONNES = 500,
    utf82 = (o) => new TextDecoder("utf-8").decode(o),
    TABLEAUX = /^(xlsx|xlsm|xls|ods|csv|tsv)$/;
  function archive2(octets, voulu) {
    let total2 = 0;
    return unzipSync(octets, {
      filter: (f) => {
        if (!voulu.test(f.name)) return !1;
        if (!f.originalSize && f.size > 8) throw new Illisible("erreur", "Archive incohérente");
        if (((total2 += f.originalSize || 0), total2 > MAX_DEPLIE2)) throw new Illisible("gros", "Classeur trop volumineux");
        return !0;
      },
    });
  }
  var feuilleVide = (nom, plus) => ({ nom, lignes: [], nos: [], fusions: 0, masquee: !1, formules: 0, coupee: !1, ...plus });
  function finir(f) {
    for (; f.lignes.length && !f.lignes[f.lignes.length - 1].some((c) => c !== "" && c !== void 0);) (f.lignes.pop(), f.nos.pop());
    return f;
  }
  function lireXlsxCases(octets) {
    let z = archive2(
        octets,
        /^xl\/(workbook|sharedStrings|styles)\.xml$|^xl\/worksheets\/[^/]+\.xml$|^xl\/_rels\/workbook\.xml\.rels$|^xl\/externalLinks\/externalLink\d+\.xml$/i,
      ),
      cle = Object.fromEntries(Object.keys(z).map((k) => [k.toLowerCase(), k])),
      part = (n) => (cle[n.toLowerCase()] ? utf82(z[cle[n.toLowerCase()]]) : ""),
      partages = [];
    {
      let s = "",
        dans = !1,
        phon = 0,
        x3 = part("xl/sharedStrings.xml");
      x3 &&
        parcourir(x3, {
          ouvre: (n, a, v) => {
            n === "si" ? (s = "") : n === "rPh" && !v ? phon++ : n === "t" && (dans = !v);
          },
          ferme: (n) => {
            n === "t" ? (dans = !1) : n === "rPh" ? phon-- : n === "si" && partages.push(s);
          },
          texte: (t) => {
            dans && !phon && (s += t);
          },
        });
    }
    let dates = [];
    {
      let perso2 = {},
        xfs = !1,
        x3 = part("xl/styles.xml");
      x3 &&
        parcourir(x3, {
          ouvre: (n, a) => {
            if (n === "numFmt") perso2[attribut(a, "numFmtId")] = attribut(a, "formatCode");
            else if (n === "cellXfs") xfs = !0;
            else if (n === "xf" && xfs) {
              let id = attribut(a, "numFmtId");
              dates.push((+id >= 14 && +id <= 17) || +id == 22 || estDateFormat(perso2[id]));
            }
          },
          ferme: (n) => {
            n === "cellXfs" && (xfs = !1);
          },
        });
    }
    let liens = {},
      feuilles = [],
      base2 = 25569;
    {
      let x3 = part("xl/_rels/workbook.xml.rels");
      x3 &&
        parcourir(x3, {
          ouvre: (n, a) => {
            n === "Relationship" && (liens[attribut(a, "Id")] = attribut(a, "Target").replace(/^\/?(xl\/)?/, "xl/"));
          },
        });
    }
    {
      let x3 = part("xl/workbook.xml");
      if (!x3) throw new Illisible("erreur", "Classeur incomplet");
      parcourir(x3, {
        ouvre: (n, a) => {
          n === "workbookPr" && /^(1|true)$/.test(attribut(a, "date1904"))
            ? (base2 = 24107)
            : n === "sheet" && feuilles.push([attribut(a, "name"), liens[(/\br:id\s*=\s*"([^"]+)"/.exec(a) || [])[1]], /hidden/i.test(attribut(a, "state"))]);
        },
      });
    }
    let sortie = [];
    for (let [nom, chemin, masquee] of feuilles) {
      let x3 = chemin && part(chemin);
      if (!x3) continue;
      let f = feuilleVide(nom, { masquee }),
        ligne2 = null,
        no = 0,
        col = 0,
        type = "",
        style = 0,
        v = "",
        lit = !1,
        dedans = !1,
        RE_R = /(?:^|\s)r="([A-Z]{1,3})(\d+)"/,
        RE_N = /(?:^|\s)r="(\d+)"/,
        RE_T = /(?:^|\s)t="(\w+)"/,
        RE_S = /(?:^|\s)s="(\d+)"/;
      (parcourir(x3, {
        ouvre(n, a, vide) {
          if (n === "c") {
            let m = RE_R.exec(a);
            ((col = m ? rangColonne(m[1]) : col + 1),
              (type = (RE_T.exec(a) || [])[1] || ""),
              (style = +(RE_S.exec(a) || [])[1] || 0),
              (v = ""),
              (dedans = !vide));
          } else if (n === "v" || (n === "t" && dedans)) lit = !vide;
          else if (n === "f") f.formules++;
          else if (n === "row") {
            let m = RE_N.exec(a);
            ((no = m ? +m[1] : no + 1), (col = -1), (ligne2 = f.lignes.length < MAX_LIGNES ? [] : null), ligne2 || (f.coupee = !0));
          } else n === "mergeCell" && f.fusions++;
        },
        ferme(n) {
          if (n === "v" || n === "t") lit = !1;
          else if (n === "c") {
            if (((dedans = !1), !ligne2 || col >= MAX_COLONNES || v === "")) return;
            let c;
            if (type === "s") c = partages[+v] || "";
            else if (type === "b") c = v === "1";
            else if (type === "e") c = new Faute(v);
            else if (type === "str" || type === "inlineStr") c = FAUTE.test(v) ? new Faute(v) : v;
            else if (type === "d") {
              let t = Date.parse(v);
              c = isNaN(t) ? v : new Jour(t);
            } else {
              let k = Number(v);
              c = Number.isFinite(k) ? (dates[style] && k > 0 && k < 2958466 ? deSerie(k, base2) : k) : v;
            }
            c !== "" && (ligne2[col] = c);
          } else if (n === "row" && ligne2) {
            if (ligne2.length) {
              for (let i2 = 0; i2 < ligne2.length; i2++) ligne2[i2] === void 0 && (ligne2[i2] = "");
              (f.lignes.push(ligne2), f.nos.push(no));
            }
            ligne2 = null;
          }
        },
        texte(t) {
          lit && (v += t);
        },
      }),
        sortie.push(finir(f)));
    }
    return { feuilles: sortie, externes: Object.keys(z).filter((n) => /externalLink\d+\.xml$/i.test(n)).length };
  }
  function lireOdsCases(octets) {
    let z = archive2(octets, /^content\.xml$/);
    if (!z["content.xml"]) throw new Illisible("erreur", "Classeur LibreOffice incomplet");
    let feuilles = [],
      f = null,
      ligne2 = null,
      no = 0,
      repL = 1,
      rep = 1,
      valeur2,
      t = "",
      paras = 0,
      prof = 0;
    return (
      parcourir(utf82(z["content.xml"]), {
        ouvre(n, a) {
          if (n === "table" && !prof++) ((f = feuilleVide(attribut(a, "name"))), (no = 0));
          else if (f)
            if (n === "table-row") ((ligne2 = []), (repL = Math.max(1, +attribut(a, "number-rows-repeated") || 1)));
            else if (n === "table-cell" || n === "covered-table-cell") {
              ((rep = Math.max(1, +attribut(a, "number-columns-repeated") || 1)),
                (t = ""),
                (paras = 0),
                (valeur2 = void 0),
                (+attribut(a, "number-columns-spanned") > 1 || +attribut(a, "number-rows-spanned") > 1) && f.fusions++,
                attribut(a, "formula") && f.formules++);
              let g = attribut(a, "value-type");
              if (g === "float" || g === "percentage" || g === "currency") valeur2 = Number(attribut(a, "value"));
              else if (g === "date") {
                let d = Date.parse(attribut(a, "date-value").slice(0, 10));
                isNaN(d) || (valeur2 = new Jour(d));
              } else g === "boolean" && (valeur2 = attribut(a, "boolean-value") === "true");
            } else
              n === "p" &&
                paras++ &&
                (t += `
`);
          else return;
        },
        ferme(n) {
          if (n === "table") !--prof && f && (feuilles.push(finir(f)), (f = null));
          else if (f) {
            if ((n === "table-cell" || n === "covered-table-cell") && ligne2) {
              let c = valeur2 !== void 0 ? valeur2 : FAUTE.test(t) ? new Faute(t) : t;
              if (c === "" && rep > 60) return;
              for (let i2 = 0; i2 < rep && ligne2.length < MAX_COLONNES; i2++) ligne2.push(c);
            } else if (n === "table-row" && ligne2) {
              let plein = ligne2.some((c) => c !== "");
              for (; ligne2.length && ligne2[ligne2.length - 1] === "";) ligne2.pop();
              if (plein)
                for (let i2 = 0; i2 < Math.min(repL, 1e3); i2++) {
                  if (f.lignes.length >= MAX_LIGNES) {
                    f.coupee = !0;
                    break;
                  }
                  (f.lignes.push(i2 ? [...ligne2] : ligne2), f.nos.push(no + i2 + 1));
                }
              ((no += repL), (ligne2 = null));
            }
          } else return;
        },
        texte(x3) {
          ligne2 && (t += x3);
        },
      }),
      { feuilles, externes: 0 }
    );
  }
  var texteDe = (o) => {
    if (o[0] === 255 && o[1] === 254) return new TextDecoder("utf-16le").decode(o.subarray(2));
    try {
      return new TextDecoder("utf-8", { fatal: !0 }).decode(o).replace(/^\ufeff/, "");
    } catch {
      return new TextDecoder("windows-1252").decode(o);
    }
  };
  function decouperCsv(texte, max2 = MAX_LIGNES) {
    let tete = texte
        .slice(0, 2e4)
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .slice(0, 12),
      note2 = (s) => {
        let n2 = tete.map((l) => l.replace(/"[^"]*"/g, "").split(s).length - 1);
        return Math.min(...n2) > 0 ? Math.min(...n2) * 1e3 + n2.reduce((a, b) => a + b, 0) : n2.reduce((a, b) => a + b, 0) / 1e3;
      },
      sep = tete.length ? [";", "	", ",", "|"].map((s) => [note2(s), s]).sort((a, b) => b[0] - a[0])[0][1] : ";",
      lignes = [],
      nos = [],
      ligne2 = [],
      c = "",
      dans = !1,
      no = 1,
      debut = 1,
      i2 = 0,
      coupee = !1,
      n = texte.length,
      poser = () => {
        (ligne2.push(c.trim()), (c = ""));
      },
      clore = () => {
        if ((poser(), ligne2.some((x3) => x3 !== ""))) {
          if (lignes.length >= max2) return ((coupee = !0), !1);
          (lignes.push(ligne2), nos.push(debut));
        }
        return ((ligne2 = []), (debut = no), !0);
      };
    for (; i2 < n; i2++) {
      let k = texte[i2];
      if (dans)
        k === '"'
          ? texte[i2 + 1] === '"'
            ? ((c += '"'), i2++)
            : (dans = !1)
          : (k ===
              `
` && no++,
            (c += k));
      else if (k === '"' && !c.trim()) ((dans = !0), (c = ""));
      else if (k === sep) poser();
      else if (
        k ===
        `
`
      ) {
        if ((no++, !clore())) break;
      } else k !== "\r" && (c += k);
    }
    return (!coupee && (c || ligne2.length) && clore(), { sep, lignes, nos, coupee });
  }
  function lireClasseur(nom, octets) {
    let e = extension(nom);
    if (!octets.length) throw new Illisible("vide", "Fichier vide");
    if (e === "csv" || e === "tsv") {
      let d = decouperCsv(texteDe(octets));
      return {
        feuilles: [finir(feuilleVide("", { lignes: d.lignes.map((l) => l.map((c) => (FAUTE.test(c) ? new Faute(c) : c))), nos: d.nos, coupee: d.coupee }))],
        externes: 0,
        brut: !0,
      };
    }
    if (e === "ods") return lireOdsCases(octets);
    if (octets[0] === 80 && octets[1] === 75) return lireXlsxCases(octets);
    if (octets.length > 8 && new DataView(octets.buffer, octets.byteOffset).getUint32(0, !0) === 3759263696) {
      if (e !== "xls") throw new Illisible("protege", "Protégé par un mot de passe");
      return { feuilles: lireXls(octets, !0).feuilles.map((f) => finir(feuilleVide(f.nom, f))), externes: 0 };
    }
    throw new Illisible("ancien", "Format non reconnu");
  }
  var NIVEAUX2 = ["", "Au départ", "Premiers pas", "En progrès", "Installé", "Maîtrisé"],
    SUJETS = [
      {
        cle: "cap",
        nom: "Donner un cap",
        question: "La direction sait-elle ce qu’elle veut faire de ses données ?",
        niveaux: [
          "Le sujet n’est jamais abordé",
          "Quelques idées, portées par une ou deux personnes",
          "Des priorités écrites pour une partie de l’activité",
          "Un plan suivi, avec des moyens",
          "Le plan est revu chaque année d’après les résultats",
        ],
      },
      {
        cle: "repondre",
        nom: "Répondre de ses données",
        question: "Pour chaque donnée importante, sait-on qui décide et qui corrige ?",
        niveaux: [
          "Personne n’est désigné",
          "On sait à qui s’adresser, sans que ce soit écrit",
          "Un responsable est écrit pour les données principales",
          "Chaque donnée importante a un responsable et un suppléant",
          "Les responsables se réunissent et arbitrent régulièrement",
        ],
      },
      {
        cle: "connaitre",
        nom: "Connaître ses données",
        question: "Existe-t-il une liste à jour des données et de leur emplacement ?",
        niveaux: [
          "Aucune liste",
          "Des listes partielles, pas à jour",
          "Une liste des données principales",
          "Une liste complète, avec le sens de chaque colonne",
          "La liste se met à jour avec chaque nouveau projet",
        ],
      },
      {
        cle: "qualite",
        nom: "Tenir la qualité",
        question: "Les erreurs sont-elles cherchées et corrigées ?",
        niveaux: [
          "On les découvre par hasard",
          "Chacun corrige son fichier de son côté",
          "Des contrôles existent sur les données principales",
          "Des contrôles réguliers, des erreurs corrigées à la source",
          "La qualité est mesurée, suivie et partagée",
        ],
      },
      {
        cle: "proteger",
        nom: "Protéger",
        question: "Les accès sont-ils limités à ceux qui en ont besoin ?",
        niveaux: [
          "On ne sait pas qui a accès à quoi",
          "Les accès sont limités, sans revue",
          "Les données sensibles sont repérées et réservées",
          "Les accès sont revus chaque année",
          "Durées, accès et traces sont contrôlés régulièrement",
        ],
      },
      {
        cle: "ethique",
        nom: "Utiliser avec justesse",
        question: "Se demande-t-on si l’usage d’une donnée est légitime et juste ?",
        niveaux: [
          "La question ne se pose pas",
          "Elle se pose au cas par cas",
          "Le délégué à la protection des données est associé aux projets",
          "Chaque nouvel usage est examiné et expliqué aux personnes",
          "Les effets des usages sont suivis dans le temps",
        ],
      },
      {
        cle: "decider",
        nom: "Décider avec les données",
        question: "Les décisions s’appuient-elles sur des données fiables ?",
        niveaux: [
          "Rarement",
          "Des chiffres sont refaits à la main avant chaque réunion",
          "Des tableaux de bord existent sur une partie de l’activité",
          "Des indicateurs partagés, dont chacun connaît la source",
          "Les données servent aussi à anticiper et à évaluer",
        ],
      },
      {
        cle: "systemes",
        nom: "Avoir les bons outils",
        question: "Les données vivent-elles dans des outils adaptés ?",
        niveaux: [
          "Surtout des fichiers personnels",
          "Un logiciel métier, complété par beaucoup d’Excel",
          "Le logiciel métier est la référence, les Excel sont connus",
          "Les outils échangent sans ressaisie",
          "Les données sont disponibles pour d’autres usages, en sécurité",
        ],
      },
      {
        cle: "competences",
        nom: "Avoir les compétences",
        question: "Les équipes savent-elles lire, saisir et vérifier une donnée ?",
        niveaux: [
          "Tout repose sur une personne",
          "Quelques agents à l’aise, sans relais",
          "Une formation de base est proposée",
          "Un référent données par service, formé et reconnu",
          "Les équipes proposent elles-mêmes des améliorations",
        ],
      },
      {
        cle: "partager",
        nom: "Partager",
        question: "Les données utiles aux autres directions leur parviennent-elles ?",
        niveaux: [
          "Chacun garde les siennes",
          "Des envois de fichiers par messagerie, à la demande",
          "Des échanges réguliers avec une ou deux directions",
          "Une source commune, sans recopie",
          "Les données utiles sont ouvertes, en interne puis au public",
        ],
      },
    ],
    pl = (n, un, des) => n.toLocaleString("fr-FR") + " " + (n > 1 ? des : un);
  function constats2(fiche) {
    let T2 = fiche.tableaux,
      B = fiche.bases,
      D = fiche.dossiers,
      E = fiche.essentielles,
      C = Object.fromEntries(SUJETS.map((s) => [s.cle, { n: 0, preuves: [] }])),
      tables = B.reduce((s, b) => s + b.n, 0),
      decrites = tables - B.reduce((s, b) => s + b.constats.nondecrites, 0);
    if (
      ((T2.length || tables) &&
        (C.connaitre.preuves.push(
          pl(T2.length, "tableau recensé", "tableaux recensés") +
            (tables ? " et " + pl(tables, "table", "tables") + " de base de données" : "") +
            " pendant la lecture.",
        ),
        (C.connaitre.n = 2)),
      T2.some((t) => t.cat && !manques(t.cat).length) &&
        (C.connaitre.preuves.push(pl(T2.filter(estComplete).length, "fiche de catalogue complète", "fiches de catalogue complètes") + " sur " + T2.length + "."), T2.filter(estComplete).length >= T2.length / 2 && (C.connaitre.n = 3)),
      tables &&
        (C.connaitre.preuves.push(Math.round((100 * decrites) / tables) + " % des tables ont une description."), decrites >= tables / 2 && (C.connaitre.n = 3)),
      T2.length)
    ) {
      let nets = T2.filter((t) => !t.graves).length;
      (C.qualite.preuves.push(pl(nets, "tableau", "tableaux") + " sur " + T2.length + " sans défaut qui fausse les résultats."),
        (C.qualite.n = nets >= T2.length * 0.8 ? 3 : nets >= T2.length * 0.4 ? 2 : 1));
    }
    if (D.length) {
      let n = D.reduce((s, d) => s + d.n, 0),
        c = D.reduce((s, d) => s + d.copies + d.versions, 0);
      C.qualite.preuves.push(pl(c, "copie ou version dépassée", "copies ou versions dépassées") + " sur " + pl(n, "fichier", "fichiers") + ".");
    }
    let sens2 = T2.filter((t) => t.perso.includes("sensible") || t.perso.includes("social")).length + B.reduce((s, b) => s + b.sensibles, 0),
      droits = D.filter((d) => d.droits),
      ouverts = droits.reduce((s, d) => s + d.droits.ecriture + d.droits.lecture, 0),
      pieces = D.reduce((s, d) => s + d.sensibles, 0);
    if (
      (sens2 &&
        C.proteger.preuves.push(
          pl(sens2, "tableau ou table contient", "tableaux ou tables contiennent") +
            " des données sensibles ou de situation sociale, d’après les titres de colonnes.",
        ),
      pieces && C.proteger.preuves.push(pl(pieces, "pièce personnelle", "pièces personnelles") + " dans les dossiers partagés, d’après leur nom."),
      droits.length
        ? (C.proteger.preuves.push(pl(ouverts, "dossier ouvert", "dossiers ouverts") + " à toute l’organisation."),
          (C.proteger.n = ouverts && (sens2 || pieces) ? 1 : ouverts ? 2 : 3))
        : (sens2 || pieces) && (C.proteger.preuves.push("Droits d’accès non relevés : le relevé de la DSI le dira."), (C.proteger.n = 2)),
      E.length)
    ) {
      let r = E.filter((e) => e.responsable).length,
        s = E.filter((e) => e.source).length;
      (C.repondre.preuves.push(r + " sur " + E.length + " données essentielles ont un responsable écrit, " + s + " une source qui fait foi."),
        (C.repondre.n = r === E.length && s === E.length ? 3 : r ? 2 : 1));
    }
    (T2.length || tables) &&
      C.systemes.preuves.push(
        pl(T2.length, "tableau", "tableaux") + " de bureautique pour " + pl(B.length, "base de données relevée", "bases de données relevées") + ".",
      );
    let org = T2.filter((t) => t.empreintes).length;
    return (
      org &&
        C.partager.preuves.push(
          pl(org, "tableau", "tableaux") + " avec un identifiant commun (SIREN ou code établissement) : la condition pour croiser sans ressaisir.",
        ),
      C
    );
  }
  var texteDe2 = (o) => {
      if (o[0] === 255 && o[1] === 254) return new TextDecoder("utf-16le").decode(o.subarray(2));
      try {
        return new TextDecoder("utf-8", { fatal: !0 }).decode(o).replace(/^\ufeff/, "");
      } catch {
        return new TextDecoder("windows-1252").decode(o);
      }
    },
    jourDe = (t) => {
      let m = /^(\d{4})-(\d\d)-(\d\d)/.exec(t || "");
      return m ? Date.UTC(+m[1], m[2] - 1, +m[3], 12) : 0;
    },
    entier = (t) => {
      let n = Number(String(t || "").replace(",", "."));
      return Number.isFinite(n) && t !== "" ? Math.round(n) : null;
    },
    ANCIENNE = /(^|_)(old|bak|bkp|backup|copie|copy|sauv|sauvegarde|save|tmp|temp|test|ancien|archive)(_|\d*$)|_(19|20)\d{6}$/i;
  function lireReleve(octets) {
    let d = decouperCsv(texteDe2(octets), 3e6),
      i2 = d.lignes.findIndex(
        (l) => (plierMot(l[0] || "") === "type" && plierMot(l[1] || "") === "chemin") || (plierMot(l[0] || "") === "base" && plierMot(l[1] || "") === "schema"),
      );
    if (i2 < 0 || i2 > 5) return null;
    let tete = d.lignes[i2].map(plierMot),
      corps = d.lignes.slice(i2 + 1),
      rang = Object.fromEntries(tete.map((t, j) => [t, j]));
    return tete[0] === "type" ? serveur(corps, d.coupee) : base(corps, rang, d.coupee);
  }
  function serveur(l, coupee) {
    let r = {
      genre: "serveur",
      racine: "Partage relevé",
      date: 0,
      inaccessibles: 0,
      coupee,
      fichiers: [],
      droits: { lus: 0, lecture: 0, ecriture: 0, rompus: 0, orphelins: 0, ouverts: [] },
    };
    for (let x3 of l)
      if (x3[0] === "F" && x3[1]) {
        let o = entier(x3[2]) || 0,
          c = x3[1].replace(/\\/g, "/");
        r.fichiers.push({ c, o, m: jourDe(x3[3]), p: 0, h: o > 0 ? o + "|" + plierMot(c.split("/").pop()) : "" });
      } else if (x3[0] === "D") {
        if (x3[5] === "" || x3[5] === void 0) continue;
        let D = r.droits;
        (D.lus++,
          x3[5] === "1" && D.lecture++,
          x3[6] === "1" && (D.ecriture++, D.ouverts.length < 200 && D.ouverts.push(x3[1] || "Racine")),
          x3[7] === "1" && D.rompus++,
          (D.orphelins += entier(x3[8]) || 0));
      } else x3[0] === "I" && ((r.racine = x3[1] || r.racine), (r.inaccessibles = entier(x3[2]) || 0), (r.date = jourDe(x3[3])));
    return r;
  }
  function base(l, R, coupee) {
    let bases = new Map(),
      v = (x3, k) => (R[k] === void 0 ? "" : x3[R[k]] || "");
    for (let x3 of l) {
      let b = v(x3, "base"),
        s = v(x3, "schema"),
        t = v(x3, "table"),
        c = v(x3, "colonne");
      if (!b || !t || !c) continue;
      bases.has(b) || bases.set(b, new Map());
      let T2 = bases.get(b),
        k = s + "." + t;
      (T2.has(k) ||
        T2.set(k, { schema: s, nom: t, lignes: entier(v(x3, "lignes")), decrite: v(x3, "table decrite") === "1", modifie: jourDe(v(x3, "modifie")), cols: [] }),
        T2.get(k).cols.push({
          titre: c,
          type: v(x3, "type"),
          cle: v(x3, "cle") === "1",
          lien: v(x3, "lien") === "1",
          vides: entier(v(x3, "vides")),
          distincts: entier(v(x3, "distincts")),
          decrite: v(x3, "colonne decrite") === "1",
        }));
    }
    return { genre: "base", coupee, bases: [...bases].map(([nom, T2]) => analyserBase(nom, [...T2.values()])) };
  }
  function analyserBase(nom, tables, maintenant = Date.now()) {
    for (let t of tables) {
      let plies = t.cols.map((c) => plierMot(c.titre)),
        gens = plies.some((p) => /\b(prenoms?|civilite|naissance|matricule)\b/.test(p));
      (t.cols.forEach((c) => {
        c.perso = personnelDe(c.titre, gens);
      }),
        (t.objet = objetDe(t.nom)));
    }
    let sig = (t) => new Set(t.cols.map((c) => plierMot(c.titre))),
      plein = tables.filter((t) => t.lignes),
      jumelles = [],
      par = new Map();
    for (let t of tables)
      if (t.cols.length >= 4) {
        let k = [...sig(t)].sort().join("|");
        (par.has(k) || par.set(k, []), par.get(k).push(t));
      }
    for (let g of par.values()) g.length > 1 && jumelles.push(g.map((t) => t.nom));
    let constats3 = {
      sanscle: plein.filter((t) => !t.cols.some((c) => c.cle)).map((t) => t.nom),
      videes: tables.filter((t) => t.lignes === 0).map((t) => t.nom),
      anciennes: tables.filter((t) => ANCIENNE.test(t.nom)).map((t) => t.nom),
      nondecrites: tables.filter((t) => !t.decrite).map((t) => t.nom),
      colonnesvides: tables.flatMap((t) =>
        t.lignes >= 50 ? t.cols.filter((c) => c.vides !== null && c.vides >= t.lignes * 0.95).map((c) => t.nom + "." + c.titre) : [],
      ),
      dormantes: tables.filter((t) => t.modifie && maintenant - t.modifie > 2 * 365.25 * 864e5).map((t) => t.nom),
      jumelles: jumelles.map((g) => g.join(" et ")),
    };
    return {
      nom,
      tables,
      n: tables.length,
      colonnes: tables.reduce((s, t) => s + t.cols.length, 0),
      lignes: tables.reduce((s, t) => s + (t.lignes || 0), 0),
      constats: constats3,
      perso: tables.filter((t) => t.cols.some((c) => /^(sensible|social)$/.test(c.perso))).map((t) => t.nom),
    };
  }
  var CONSTATS_BASE = {
    sanscle: ["Tables sans clé principale", 3, "Rien n’empêche les doublons : ajouter une clé avec l’éditeur ou la DSI."],
    jumelles: ["Tables aux colonnes identiques", 2, "Sans doute des copies : dire laquelle fait foi."],
    anciennes: ["Tables de copie, d’essai ou de sauvegarde", 2, "Vérifier qu’elles ne servent plus, puis les retirer avec la DSI."],
    colonnesvides: ["Colonnes vides à plus de 95 %", 1, "Se demander si elles servent encore."],
    videes: ["Tables sans aucune ligne", 1, "Normal pour une fonction non utilisée ; à documenter."],
    dormantes: ["Tables sans mouvement depuis plus de deux ans", 1, "À archiver ou à documenter."],
    nondecrites: ["Tables sans description", 1, "Une phrase par table : c’est la base du dictionnaire des données."],
  };
  var TYPE = "dossiers-au-clair",
    V = 1,
    ficheNeuve = () => ({
      type: TYPE,
      v: V,
      direction: "",
      date: Date.now(),
      redacteur: "",
      dossiers: [],
      tableaux: [],
      bases: [],
      geo: [],
      niveaux: {},
      essentielles: [],
      tresors: [],
      notes: "",
      exemple: !1,
    });
  function resumerTableau(chemin, r, date) {
    let t = reunir(r.feuilles),
      par = {};
    for (let a of [...r.feuilles.flatMap((f) => f.anomalies), ...r.generales]) par[a.regle] = (par[a.regle] || 0) + a.n;
    let gros = [...r.feuilles].sort((a, b) => b.lignes - a.lignes)[0],
      cols = r.feuilles.flatMap((f) =>
        f.cols.map((c) => ({
          f: f.feuille,
          titre: c.titre,
          nature: c.nature,
          remplies: c.remplies,
          lignes: f.lignes,
          distincts: c.distincts,
          perso: c.perso,
          cle: !!c.cle,
        })),
      );
    return {
      nom: chemin.split("/").pop(),
      chemin,
      objet: gros.objet,
      feuilles: r.feuilles.length,
      lignes: t.lignes,
      colonnes: t.colonnes,
      criteres: t.criteres,
      bilan: {
        attendues: t.attendues,
        remplies: t.remplies,
        verifiables: t.verifiables,
        fausses: t.fausses,
        ecrites: t.ecrites,
        incoherentes: t.incoherentes,
        doubles: t.doubles,
        titres: t.titres,
      },
      regles: par,
      graves: Object.keys(par)
        .filter((k) => REGLES[k][1] === 3)
        .reduce((s, k) => s + par[k], 0),
      perso: [...new Set(cols.map((c) => c.perso).filter(Boolean))],
      recent: Math.max(0, ...r.feuilles.map((f) => f.recent)),
      date: date || 0,
      empreintes: gros.empreintes || (r.feuilles.find((f) => f.empreintes) || {}).empreintes || null,
      cols,
    };
  }
  var resumerDossier = (A, racine, source, plus = {}) => ({
      racine,
      source,
      n: A.n,
      o: A.o,
      mesures: Object.fromEntries(A.mesures.map((m) => [m.cle, m.incertain ? null : m.valeur])),
      par: A.par,
      copies: A.copies.n,
      versions: A.versions.n,
      sensibles: A.sensibles,
      ...plus,
    }),
    resumerBase = (b) => ({
      nom: b.nom,
      n: b.n,
      colonnes: b.colonnes,
      lignes: b.lignes,
      constats: Object.fromEntries(Object.keys(CONSTATS_BASE).map((k) => [k, b.constats[k].length])),
      sensibles: b.perso.length,
      tables: b.tables
        .slice(0, 3e3)
        .map((t) => ({
          nom: t.nom,
          objet: t.objet,
          lignes: t.lignes,
          decrite: t.decrite,
          cols: t.cols
            .slice(0, 400)
            .map((c) => ({
              titre: c.titre,
              nature: c.type,
              remplies: c.vides === null || t.lignes === null ? null : t.lignes - c.vides,
              distincts: c.distincts,
              perso: c.perso,
              cle: c.cle,
            })),
        })),
    }),
    T = (x3, max2 = 200) => (typeof x3 == "string" ? x3.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max2) : ""),
    N = (x3, max2 = 1e15) => (typeof x3 == "number" && Number.isFinite(x3) ? Math.min(max2, Math.max(0, x3)) : 0),
    L2 = (x3, max2) => (Array.isArray(x3) ? x3.slice(0, max2) : []),
    O = (x3) => (x3 && typeof x3 == "object" && !Array.isArray(x3) ? x3 : {}),
    PC = (x3) => (x3 === null ? null : typeof x3 == "number" ? Math.min(100, Math.max(0, Math.round(x3))) : null),
    PERSO2 = /^(sensible|social|identite|coordonnees)$/,
    comptes = (x3, cles) => {
      let o = O(x3),
        r = {};
      for (let k of cles) Object.prototype.hasOwnProperty.call(o, k) && (r[k] = N(o[k]));
      return r;
    },
    perso = (x3) => (PERSO2.test(x3) ? x3 : ""),
    colonne = (c) => (
      (c = O(c)),
      {
        f: T(c.f, 120),
        titre: T(c.titre, 160),
        nature: T(c.nature, 60),
        remplies: c.remplies === null ? null : N(c.remplies),
        lignes: N(c.lignes),
        distincts: c.distincts === null ? null : N(c.distincts),
        perso: perso(c.perso),
        cle: c.cle === !0,
      }
    );
  /* la fiche de catalogue et le plan d'un dossier, relus depuis un fichier : rien n'est cru sur parole */
  var relireCat = (x3, repli) => {
      if (!x3 || typeof x3 != "object") return void 0;
      let parmi = (l, v) => (l.some((y) => y[0] === v) ? v : "");
      return {
        id: /^dac-[a-z0-9]{10}$/.test(x3.id) ? x3.id : identifiant(repli),
        resume: T(x3.resume, 200),
        responsable: T(x3.responsable, 200),
        maj: parmi(RYTHMES, x3.maj),
        acces: parmi(ACCES, x3.acces),
        ia: parmi(USAGES_IA, x3.ia),
        place: /^\d{3}$/.test(x3.place) ? x3.place : "",
      };
    },
    relirePlan = (p) => ({
      plan: T(p.plan, 8),
      mission: /^(\d{2,3})?$/.test(p.mission) ? p.mission : "",
      rubriques: L2(p.rubriques, 300).filter((y) => Array.isArray(y) && /^\d{3}$/.test(y[0])).map((y) => [y[0], ...[1, 2, 3, 4, 5, 6].map((k) => N(y[k]))]),
      adecider: N(p.adecider),
      horsplan: N(p.horsplan),
      maintenant: [0, 1].map((k) => N(L2(p.maintenant, 2)[k])),
      choix: L2(p.choix, 2e3).filter((y) => Array.isArray(y) && typeof y[0] == "string" && /^\d{3}$/.test(y[1])).map((y) => [T(y[0], 400), y[1]]),
    });
  function relireFiche(texte) {
    let j;
    try {
      j = JSON.parse(texte);
    } catch {
      return null;
    }
    if (!j || j.type !== TYPE || j.v !== V) return null;
    let f = ficheNeuve();
    ((f.direction = T(j.direction, 120)),
      (f.redacteur = T(j.redacteur, 120)),
      (f.notes = T(j.notes, 4e3)),
      (f.date = N(j.date, Date.now() + 864e5) || Date.now()),
      (f.exemple = j.exemple === !0),
      (f.dossiers = L2(j.dossiers, 200).map((d) => {
        d = O(d);
        let par = {};
        for (let k of ["libre", "visa", "trier", "verser", "decider", "garder"]) par[k] = { n: N(O(O(d.par)[k]).n), o: N(O(O(d.par)[k]).o) };
        let m = O(d.mesures),
          x3 = O(d.droits);
        return {
          racine: T(d.racine),
          source: d.source === "releve" ? "releve" : "dossier",
          n: N(d.n),
          o: N(d.o),
          mesures: Object.fromEntries(["unicite", "fraicheur", "durees", "noms", "classement", "formats"].map((k) => [k, PC(m[k])])),
          par,
          copies: N(d.copies),
          versions: N(d.versions),
          sensibles: N(d.sensibles),
          ...(d.plan && typeof d.plan == "object" ? { plan: relirePlan(d.plan) } : {}),
          ...(d.droits
            ? {
                droits: {
                  lus: N(x3.lus),
                  lecture: N(x3.lecture),
                  ecriture: N(x3.ecriture),
                  rompus: N(x3.rompus),
                  orphelins: N(x3.orphelins),
                  ouverts: L2(x3.ouverts, 200).map((y) => T(y, 300)),
                },
              }
            : {}),
        };
      })),
      (f.tableaux = L2(j.tableaux, 2e3).map((t) => {
        t = O(t);
        let c = O(t.criteres),
          e = O(t.empreintes);
        return {
          nom: T(t.nom),
          chemin: T(t.chemin, 400),
          objet: T(t.objet, 60),
          feuilles: N(t.feuilles),
          lignes: N(t.lignes),
          colonnes: N(t.colonnes),
          criteres: Object.fromEntries(Object.keys(CRITERES).map((k) => [k, PC(c[k])])),
          bilan: comptes(t.bilan, ["attendues", "remplies", "verifiables", "fausses", "ecrites", "incoherentes", "doubles", "titres"]),
          regles: comptes(t.regles, Object.keys(REGLES)),
          graves: N(t.graves),
          perso: L2(t.perso, 4).map(perso).filter(Boolean),
          recent: N(t.recent, 4e12),
          date: N(t.date, 4e12),
          empreintes: /^(siren|uai)$/.test(e.cle) ? { cle: e.cle, n: N(e.n), h: L2(e.h, 256).map((x3) => N(x3, 4294967295)) } : null,
          cols: L2(t.cols, 2e3).map(colonne),
          ...(t.cat ? { cat: relireCat(t.cat, T(t.chemin, 400)) } : {}),
        };
      })),
      (f.geo = L2(j.geo, 500).map((g) => {
        g = O(g);
        return { racine: T(g.racine), chemin: T(g.chemin, 400), nom: T(g.nom), o: N(g.o), date: N(g.date, 4e12), ...(g.cat ? { cat: relireCat(g.cat, T(g.chemin, 400)) } : {}) };
      })),
      (f.bases = L2(j.bases, 500).map(
        (b) => (
          (b = O(b)),
          {
            nom: T(b.nom),
            n: N(b.n),
            colonnes: N(b.colonnes),
            lignes: N(b.lignes),
            constats: { ...Object.fromEntries(Object.keys(CONSTATS_BASE).map((k) => [k, 0])), ...comptes(b.constats, Object.keys(CONSTATS_BASE)) },
            sensibles: N(b.sensibles),
            tables: L2(b.tables, 3e3).map(
              (t) => (
                (t = O(t)),
                {
                  nom: T(t.nom),
                  objet: T(t.objet, 60),
                  lignes: t.lignes === null ? null : N(t.lignes),
                  decrite: t.decrite === !0,
                  cols: L2(t.cols, 400).map(colonne),
                }
              ),
            ),
          }
        ),
      )));
    let n = O(j.niveaux);
    for (let s of SUJETS) {
      let x3 = O(Object.prototype.hasOwnProperty.call(n, s.cle) ? n[s.cle] : null),
        k = Math.round(N(x3.n, 5));
      (k || x3.preuve) && (f.niveaux[s.cle] = { n: k, preuve: T(x3.preuve, 600) });
    }
    f.tresors = relireTresors(j.tresors);
    return (
      (f.essentielles = L2(j.essentielles, 60).map(
        (e) => (
          (e = O(e)),
          { nom: T(e.nom, 120), objet: T(e.objet, 60), source: T(e.source), responsable: T(e.responsable, 120), copies: T(e.copies, 300), maj: T(e.maj, 80) }
        ),
      )),
      f
    );
  }
  var pl2 = (n, un, des) => n.toLocaleString("fr-FR") + " " + (n > 1 ? des : un);
  function planDaction(f) {
    let l = [],
      S3 = (x3, k) => x3.reduce((s, y) => s + (k(y) || 0), 0),
      T2 = f.tableaux,
      D = f.dossiers,
      B = f.bases,
      ajouter2 = (cle, titre2, ampleur, utilite, effort, qui) => l.push({ cle, titre: titre2, ampleur, utilite, effort, qui }),
      R = (k) => S3(T2, (t) => t.regles[k]),
      pieces = S3(D, (d) => d.sensibles),
      ouverts = S3(D, (d) => d.droits && d.droits.ecriture),
      ouvertsL = S3(D, (d) => d.droits && d.droits.lecture),
      orphelins = S3(D, (d) => d.droits && d.droits.orphelins),
      sens2 = T2.filter((t) => t.perso.includes("sensible") || t.perso.includes("social")).length,
      graves = S3(T2, (t) => t.graves),
      graphies = R("graphie") + R("frappe") + R("melange") + R("datetexte"),
      doubles = R("identifiant") + R("doublon") + R("homonyme");
    ((ouverts || ouvertsL) &&
      ajouter2(
        "droits",
        "Refermer les dossiers ouverts à toute l’organisation",
        pl2(ouvertsL, "dossier lisible", "dossiers lisibles") + ", " + pl2(ouverts, "modifiable", "modifiables"),
        3,
        1,
        "La DSI, avec la direction",
      ),
      sens2 &&
        ajouter2(
          "sensibles",
          "Vérifier l’accès et la durée des tableaux qui contiennent des données sensibles",
          pl2(sens2, "tableau", "tableaux"),
          3,
          1,
          "La direction, avec le délégué à la protection des données",
        ),
      pieces && ajouter2("pieces", "Sortir les pièces personnelles des dossiers partagés", pl2(pieces, "fichier", "fichiers"), 3, 1, "La direction"));
    let E = f.essentielles,
      sansR = E.filter((e) => !e.responsable).length,
      sansS = E.filter((e) => !e.source).length;
    (E.length
      ? sansR + sansS &&
        ajouter2(
          "responsables",
          "Compléter la source et le responsable des données essentielles",
          pl2(E.filter((e) => !e.responsable || !e.source).length, "donnée", "données") + " sur " + E.length,
          3,
          1,
          "La direction",
        )
      : ajouter2(
          "essentielles",
          "Désigner les cinq à dix données essentielles, leur source et leur responsable",
          "Un atelier d’une heure et demie",
          3,
          1,
          "La direction",
        ),
      graves &&
        ajouter2(
          "erreurs",
          "Corriger les défauts qui faussent les résultats",
          pl2(graves, "case ou ligne", "cases ou lignes") + " dans " + pl2(T2.filter((t) => t.graves).length, "tableau", "tableaux"),
          3,
          2,
          "Les agents qui tiennent les tableaux",
        ),
      doubles && ajouter2("doublons", "Fusionner les doublons", pl2(doubles, "ligne", "lignes") + " à vérifier", 2, 2, "Les agents qui tiennent les tableaux"),
      graphies &&
        ajouter2(
          "listes",
          "Passer aux listes déroulantes et aux vraies dates",
          pl2(graphies, "case", "cases") + " à harmoniser",
          2,
          1,
          "Les agents qui tiennent les tableaux",
        ),
      R("sanstitre") + R("titredouble") + R("fusion") + R("total") + R("entete") + R("avant") &&
        ajouter2(
          "forme",
          "Remettre les tableaux en forme : un titre par colonne, une ligne par élément",
          pl2(T2.filter((t) => ["sanstitre", "titredouble", "fusion", "total", "entete", "avant"].some((k) => t.regles[k])).length, "tableau", "tableaux"),
          2,
          1,
          "Les agents qui tiennent les tableaux",
        ));
    let jeux = [...T2, ...(f.geo || [])],
      sansFiche = jeux.filter((t) => !estComplete(t)).length,
      ranges = S3(D, (d) => d.plan && d.plan.rubriques.reduce((s, y) => s + y[1], 0)),
      indecis = S3(D, (d) => d.plan && d.plan.adecider);
    (sansFiche && ajouter2("catalogue", "Compléter les fiches du catalogue : usage, responsable, accès", pl2(sansFiche, "fiche", "fiches") + " sur " + jeux.length, 3, 1, "La direction"),
      ranges &&
        ajouter2("plan", "Ranger ce qui sert encore, après le nettoyage", pl2(S3(D, (d) => d.plan && d.plan.maintenant[0]), "déplacement", "déplacements") + (indecis ? ", " + pl2(indecis, "fichier", "fichiers") + " à décider" : ""), 2, 2, "La direction, avec les Archives et la DSI"));
    let cv = S3(D, (d) => d.copies + d.versions);
    cv && ajouter2("copies", "Supprimer les copies et les versions dépassées", pl2(cv, "fichier", "fichiers"), 2, 1, "La direction, après une sauvegarde");
    let vt = S3(D, (d) => d.par.visa.n + d.par.trier.n + d.par.verser.n);
    (vt &&
      ajouter2("archives", "Préparer le visa et les versements avec les Archives", pl2(vt, "fichier", "fichiers"), 2, 2, "La direction, avec les Archives"),
      orphelins && ajouter2("comptes", "Retirer des droits les comptes supprimés", pl2(orphelins, "droit", "droits"), 1, 1, "La DSI"));
    let nd = S3(B, (b) => b.constats.nondecrites),
      sc = S3(B, (b) => b.constats.sanscle),
      an = S3(B, (b) => b.constats.anciennes + b.constats.jumelles);
    return (
      sc && ajouter2("cles", "Faire ajouter une clé aux tables qui n’en ont pas", pl2(sc, "table", "tables"), 2, 3, "La DSI, avec l’éditeur"),
      an && ajouter2("tables", "Dire quelles tables de copie ou d’essai servent encore", pl2(an, "table", "tables"), 2, 1, "La DSI"),
      nd &&
        ajouter2(
          "dictionnaire",
          "Décrire les tables et les colonnes principales",
          pl2(nd, "table", "tables") + " sans description",
          2,
          2,
          "La DSI, avec la direction",
        ),
      l.sort((a, b) => b.utilite - b.effort - (a.utilite - a.effort) || b.utilite - a.utilite || a.effort - b.effort)
    );
  }
  var bon = (v, seuil) => (v == null ? null : v >= seuil),
    moyenne = (l) => {
      let x3 = l.filter((y) => typeof y == "number");
      return x3.length ? x3.reduce((a, b) => a + b, 0) / x3.length : null;
    };
  function usagesPossibles(f) {
    let D = f.dossiers,
      T2 = f.tableaux,
      m = (k) => moyenne(D.map((d) => d.mesures[k])),
      c = T2.length ? reunir(T2.map((t) => ({ lignes: t.lignes, colonnes: t.colonnes, bilan: t.bilan }))).criteres : {},
      nets = T2.length ? (100 * T2.filter((t) => !t.graves).length) / T2.length : null,
      droits = D.some((d) => d.droits) ? 100 - Math.min(100, D.reduce((s, d) => s + (d.droits ? d.droits.lecture + d.droits.ecriture : 0), 0) * 100) : null,
      sens2 = T2.some((t) => /sensible|social/.test(t.perso.join())) || f.bases.some((b) => b.sensibles),
      E = f.essentielles,
      foi = E.length ? (100 * E.filter((e) => e.source && e.responsable).length) / E.length : null,
      cle = T2.length ? (T2.some((t) => t.empreintes || t.cols.some((x3) => /^(insee|siret|siren|uai)$/.test(x3.nature))) ? 100 : 0) : null,
      cond = (nom, ok) => ({ nom, ok }),
      unique = cond("Une seule version de chaque document", bon(m("unicite"), 95)),
      acces = cond("Des accès vérifiés, aucun dossier ouvert à tous", bon(droits, 100)),
      jour5 = cond("Des documents à jour ou datés", bon(m("fraicheur"), 60)),
      noms2 = cond("Des noms qui disent le contenu", bon(m("noms"), 90)),
      juste = cond("Des tableaux sans défaut qui fausse les résultats", bon(nets, 80)),
      source = cond("Une source qui fait foi et un responsable", bon(foi, 100)),
      plein = cond("Des cases bien remplies", bon(c.complet, 95)),
      jeux = [...T2, ...(f.geo || [])],
      decrit = cond("Des données décrites au catalogue, avec un usage autorisé", jeux.length ? jeux.every(estComplete) : null);
    return [
      { cle: "chercher", nom: "Répondre à une question à partir des documents de référence", valeur: 3, conditions: [unique, acces, jour5, noms2] },
      {
        cle: "rediger",
        nom: "Préparer un premier jet : note, compte rendu, courrier type",
        valeur: 2,
        conditions: [cond("Des modèles à jour, dans une seule version", bon(m("unicite"), 95)), acces],
      },
      { cle: "synthese", nom: "Résumer de longs rapports", valeur: 2, conditions: [acces, unique] },
      {
        cle: "classer",
        nom: "Proposer un nom et un classement aux fichiers",
        valeur: 2,
        conditions: [cond("Des noms clairs et un rangement commun", bon(m("classement"), 90)), acces],
      },
      {
        cle: "rapprocher",
        nom: "Rapprocher deux listes d’organismes sans ressaisie",
        valeur: 3,
        conditions: [cond("Un identifiant commun (SIRET, code INSEE, code établissement)", bon(cle, 100)), juste, source],
      },
      { cle: "controler", nom: "Contrôler les pièces ou les montants d’un dossier", valeur: 3, conditions: [juste, plein, source] },
      { cle: "anticiper", nom: "Anticiper une charge ou une dépense", valeur: 3, conditions: [juste, plein, source] },
      { cle: "agir", nom: "Confier une tâche à un agent IA, sous contrôle", valeur: 3, conditions: [decrit, source, juste, acces, unique] },
      { cle: "droits", nom: "Aider à instruire un droit ou une prestation", valeur: 3, personnes: !0, conditions: [juste, source, acces] },
    ]
      .map((u) => {
        let manque = u.conditions.filter((x3) => x3.ok === !1),
          inconnu = u.conditions.filter((x3) => x3.ok === null),
          etat = u.personnes ? "avis" : manque.length ? "preparer" : inconnu.length ? "verifier" : "pret";
        return { ...u, manque: manque.map((x3) => x3.nom), inconnu: inconnu.map((x3) => x3.nom), etat, sensible: sens2 };
      })
      .filter((u) => u.cle !== "droits" || sens2)
      .sort(
        (a, b) =>
          ["pret", "verifier", "preparer", "avis"].indexOf(a.etat) - ["pret", "verifier", "preparer", "avis"].indexOf(b.etat) ||
          a.manque.length - b.manque.length ||
          b.valeur - a.valeur,
      );
  }
  var ETATS2 = { pret: "Les données le permettent", verifier: "À vérifier", preparer: "Données à préparer", avis: "Avis d’abord" };
  function vueDe(f) {
    let t = f.tableaux.length ? reunir(f.tableaux.map((x3) => ({ lignes: x3.lignes, colonnes: x3.colonnes, bilan: x3.bilan }))) : null,
      C = constats2(f),
      niveaux = Object.fromEntries(
        SUJETS.map((s) => {
          let d = f.niveaux[s.cle] || {};
          return [s.cle, { n: d.n || C[s.cle].n, dit: !!d.n, preuve: d.preuve || "", preuves: C[s.cle].preuves }];
        }),
      );
    return {
      fichiers: f.dossiers.reduce((s, d) => s + d.n, 0),
      octets: f.dossiers.reduce((s, d) => s + d.o, 0),
      tableaux: f.tableaux.length,
      lignes: f.tableaux.reduce((s, x3) => s + x3.lignes, 0),
      bases: f.bases.length,
      tables: f.bases.reduce((s, b) => s + b.n, 0),
      criteres: t ? t.criteres : null,
      niveaux,
      plan: planDaction(f),
      usages: usagesPossibles(f),
      repondus: SUJETS.filter((s) => (f.niveaux[s.cle] || {}).n).length,
    };
  }
  var OBJETS_NOMS = [...OBJETS.map((o) => o[0]), "Organismes"].sort((a, b) => a.localeCompare(b, "fr"));
  var nb2 = (n) => (n || 0).toLocaleString("fr-FR"),
    pl3 = (n, un, des) => nb2(n) + " " + (n > 1 ? des : un),
    jour3 = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
    court = (t) => (t ? new Date(t).toLocaleDateString("fr-FR") : ""),
    pct = (v) => (v == null ? "–" : v + " %"),
    EFFORT = ["", "Léger", "Moyen", "Important"],
    UTILE = ["", "À noter", "Utile", "Prioritaire"],
    pied = (version, t = Date.now()) =>
      "Préparé avec Dossiers au clair " +
      version +
      " le " +
      new Date(t).toLocaleDateString("fr-FR") +
      ", sur le poste, par des règles et des comptages.",
    SOURCE_SUJETS =
      "Dix sujets et cinq niveaux adaptés du « Data Maturity Assessment for Government », gouvernement du Royaume-Uni, sous Open Government Licence v3.0.",
    LIMITES = [
      "Les constats viennent de règles simples et vérifiables. Rien ne quitte le poste.",
      "Les critères de qualité s’inspirent de la norme ISO/IEC 25012. Ce n’est ni une certification ni un contrôle de conformité à cette norme.",
      "Les données personnelles sont repérées par le titre des colonnes et le nom des fichiers : c’est une aide au registre des traitements, pas un inventaire complet.",
      "L’outil ne dit pas si une donnée est vraie : une date bien écrite peut être fausse. Seule la direction peut le dire.",
      "L’outil regarde des données et des dossiers. Il ne mesure pas le travail des personnes.",
    ];
  function resumeDirection(f, V2 = vueDe(f)) {
    let l = [];
    return (
      V2.fichiers && l.push(pl3(V2.fichiers, "fichier", "fichiers") + " (" + volume(V2.octets) + ")"),
      V2.tableaux && l.push(pl3(V2.tableaux, "tableau", "tableaux") + " et " + pl3(V2.lignes, "ligne", "lignes")),
      V2.tables && l.push(pl3(V2.tables, "table", "tables") + " dans " + pl3(V2.bases, "base", "bases")),
      l.length ? l.join(", ") + "." : "Aucune donnée relevée pour le moment."
    );
  }
  function ficheWord(f, version) {
    let V2 = vueDe(f),
      T2 = f.tableaux,
      regles = {};
    T2.forEach((t) =>
      Object.entries(t.regles).forEach(([k, n]) => {
        (((regles[k] = regles[k] || { n: 0, t: 0 }).n += n), regles[k].t++);
      }),
    );
    let frequents = Object.entries(regles).sort((a, b) => REGLES[b[0]][1] - REGLES[a[0]][1] || b[1].n - a[1].n),
      perso2 = T2.filter((t) => t.perso.length);
    return word(
      [
        titre("Fiche données : " + (f.direction || "direction à nommer")),
        para([
          { t: jour3(f.date) + (f.redacteur ? " · " + f.redacteur : "") + ". " },
          V2.repondus < SUJETS.length ? { t: "Constats automatiques, à confirmer avec la direction.", gras: !0 } : "Constats confirmés avec la direction.",
        ]),
        inter("En bref"),
        para(resumeDirection(f, V2)),
        ...V2.plan.slice(0, 3).map((a) => puce([{ t: a.titre + " : ", gras: !0 }, a.ampleur + "."])),
        inter("Plan d’action"),
        V2.plan.length
          ? tableau(
              [
                ["", 420],
                ["Action", 3300],
                ["Ampleur", 2120],
                ["Utilité", 1150],
                ["Effort", 1150],
                ["Qui", 1600],
              ],
              V2.plan.map((a, i2) => [i2 + 1, a.titre, a.ampleur, UTILE[a.utilite], EFFORT[a.effort], a.qui]),
            )
          : para("Aucune action proposée."),
        inter("Dix sujets, cinq niveaux"),
        para("« Proposé » : niveau déduit des constats, trois au maximum. « Confirmé » : niveau choisi avec la direction."),
        tableau(
          [
            ["Sujet", 2100],
            ["Niveau", 1900],
            ["Ce qui le montre", 5740],
          ],
          SUJETS.map((s) => {
            let n = V2.niveaux[s.cle];
            return [
              s.nom,
              n.n
                ? n.n +
                  ". " +
                  NIVEAUX2[n.n] +
                  `
` +
                  (n.dit ? "Confirmé" : "Proposé")
                : "À voir en entretien",
              [n.preuve, ...n.preuves].filter(Boolean).join(`
`),
            ];
          }),
        ),
        ...(T2.length
          ? [
              inter("Qualité des tableaux"),
              para("Chaque pourcentage est la part sans défaut. Un tableau de 1 000 lignes à 99 % a encore dix lignes à revoir."),
              tableau(
                [
                  ["Tableau", 2740],
                  ["Lignes", 900, "droite"],
                  ...Object.values(CRITERES).map((c) => [c.nom === "Compréhensible" ? "Compré-hensible" : c.nom, 1020, "droite"]),
                  ["Défauts graves", 1e3, "droite"],
                ],
                [...T2]
                  .sort((a, b) => b.graves - a.graves)
                  .slice(0, 40)
                  .map((t) => [t.nom, nb2(t.lignes), ...Object.keys(CRITERES).map((k) => pct(t.criteres[k])), t.graves ? nb2(t.graves) : ""]),
              ),
              inter("Défauts à corriger"),
              tableau(
                [
                  ["Défaut", 3500],
                  ["Nombre", 950, "droite"],
                  ["Tableaux", 1150, "droite"],
                  ["Que faire", 4140],
                ],
                frequents.map(([k, x3]) => [REGLES[k][2], nb2(x3.n), x3.t, REGLES[k][3]]),
              ),
            ]
          : []),
        ...(f.dossiers.length
          ? [
              inter("Fichiers partagés"),
              tableau(
                [
                  ["Dossier", 3140],
                  ["Fichiers", 1100, "droite"],
                  ["Poids", 1200, "droite"],
                  ["Copies et versions", 1400, "droite"],
                  ["Pièces personnelles", 1400, "droite"],
                  ["Ouverts à tous", 1500, "droite"],
                ],
                f.dossiers.map((d) => [
                  d.racine,
                  nb2(d.n),
                  volume(d.o),
                  nb2(d.copies + d.versions),
                  nb2(d.sensibles),
                  d.droits ? nb2(d.droits.lecture + d.droits.ecriture) : "non relevé",
                ]),
              ),
            ]
          : []),
        ...(f.bases.length
          ? [
              inter("Bases de données"),
              tableau(
                [["Constat", 4700], ...f.bases.slice(0, 4).map((b) => [b.nom, Math.floor(5040 / Math.min(4, f.bases.length)), "droite"])],
                [
                  ["Tables", ...f.bases.slice(0, 4).map((b) => nb2(b.n))],
                  ["Lignes", ...f.bases.slice(0, 4).map((b) => nb2(b.lignes))],
                  ...Object.entries(CONSTATS_BASE).map(([k, c]) => [c[0], ...f.bases.slice(0, 4).map((b) => nb2(b.constats[k]))]),
                  ["Tables avec données sensibles ou sociales", ...f.bases.slice(0, 4).map((b) => nb2(b.sensibles))],
                ],
              ),
            ]
          : []),
        ...(perso2.length
          ? [
              inter("Données personnelles, d’après les titres"),
              para("À rapprocher du registre des traitements, avec le délégué à la protection des données."),
              tableau(
                [
                  ["Tableau", 3300],
                  ["Nature", 2500],
                  ["Colonnes", 3940],
                ],
                perso2.slice(0, 40).map((t) => [
                  t.nom,
                  t.perso.map((p) => PERSO_NOMS[p]).join(`
`),
                  t.cols
                    .filter((c) => c.perso)
                    .map((c) => c.titre)
                    .slice(0, 14)
                    .join(", "),
                ]),
              ),
            ]
          : []),
        ...((f.tresors || []).length ? [inter("Les trésors"), para("Des données qui serviraient à d’autres, désignées par le service."), tableau(COLONNES_TRESORS, lignesTresors([f], !1))] : []),
        ...(f.essentielles.length
          ? [
              inter("Données essentielles"),
              tableau(
                [
                  ["Donnée", 2300],
                  ["Source qui fait foi", 2700],
                  ["Responsable", 2100],
                  ["Autres copies", 2640],
                ],
                f.essentielles.map((e) => [e.nom, e.source || "à préciser", e.responsable || "à désigner", e.copies]),
              ),
            ]
          : []),
        ...(domainesDe(f).length
          ? [
              inter("Ce qu’il y a dans les dossiers"),
              tableau([["Grand dossier", 7240], ["Fichiers", 2500, "droite"]], domainesDe(f).map(([c, n]) => [nomRubrique(c), nb2(n)])),
            ]
          : []),
        ...(f.tableaux.length + f.geo.length
          ? [
              inter("Le catalogue"),
              tableau(
                [["Donnée", 2900], ["À quoi elle sert", 2700], ["Responsable", 2000], [voletIA() ? "Accès, et IA" : "Accès", 2140]],
                ficheEtGeo(f).tableaux.slice(0, 40).map((t) => {
                  let c = t.cat || {};
                  return [t.nom, c.resume || "à écrire", c.responsable || "à désigner", (c.acces ? choixDe(ACCES, c.acces) : "accès à préciser") + (voletIA() ? "\n" + (c.ia ? choixDe(USAGES_IA, c.ia) : "IA à décider") : "")];
                }),
              ),
            ]
          : []),
        ...(voletIA() ? [
        inter("Où l’IA pourrait aider, un jour"),
        para("Cette partie ne demande aucune IA : elle compare l’état des données aux conditions de chaque usage."),
        tableau(
          [
            ["Usage", 3700],
            ["État", 1900],
            ["Ce qui manque ou reste à vérifier", 4140],
          ],
          V2.usages.map((u) => [
            u.nom,
            ETATS2[u.etat],
            u.etat === "avis"
              ? "Avis du délégué à la protection des données avant tout essai : cet usage peut être classé à haut risque par le règlement européen sur l’IA."
              : [...u.manque, ...u.inconnu.map((x3) => x3 + " (non mesuré)")].join(`
`),
          ]),
        ),
        ] : []),
        ...(f.notes
          ? [
              inter("Notes d’entretien"),
              ...f.notes
                .split(
                  `
`,
                )
                .filter(Boolean)
                .map((x3) => para(x3)),
            ]
          : []),
        inter("Méthode et limites"),
        ...LIMITES.map(puce),
        puce(SOURCE_SUJETS),
      ],
      { nom: "Fiche données", pied: pied(version) },
    );
  }
  function trameWord(f, version) {
    let V2 = vueDe(f),
      aDire = SUJETS.filter((s) => !V2.niveaux[s.cle].dit),
      objets = [...new Set(f.tableaux.map((t) => t.objet).filter(Boolean))],
      case_ = "☐ Exact   ☐ À corriger",
      faits = [resumeDirection(f, V2), ...SUJETS.flatMap((s) => V2.niveaux[s.cle].preuves)].filter((x3, i2, a) => a.indexOf(x3) === i2).slice(0, 12),
      vide = (n) =>
        Array.from({ length: n }, () => [
          `
`,
          "",
          "",
          "",
        ]);
    return word(
      [
        titre("Entretien données : " + (f.direction || "direction à nommer")),
        para("Une heure et demie. Les faits sont déjà relevés : l’entretien sert à les corriger et à parler de ce qu’aucun outil ne voit."),
        tableau(
          [
            ["Temps", 1200],
            ["Objet", 8540],
          ],
          [
            ["10 min", "Pourquoi cette démarche, ce qui en sortira, ce qu’elle ne fera pas (juger des personnes)"],
            ["20 min", "Confirmer ou corriger les constats"],
            ["30 min", "Les données essentielles : source, responsable, copies"],
            ["20 min", "Les sujets sans preuve : usages, compétences, partage"],
            ["10 min", "Les deux ou trois premières actions, et une date"],
          ],
        ),
        inter("1. Les constats à confirmer"),
        tableau(
          [
            ["Constat", 6300],
            ["Avis de la direction", 3440],
          ],
          faits.map((x3) => [
            x3,
            case_ +
              `
`,
          ]),
        ),
        inter("2. Les données essentielles"),
        ...((f.tresors || []).length ? [para([{ t: "Trésors désignés par le service, à confirmer. ", gras: !0 }, "Le service pense que ces données serviraient à d’autres."]), tableau(COLONNES_TRESORS, lignesTresors([f], !1))] : []),
        para("Question d’ouverture : « Quelles sont les cinq données sans lesquelles le service s’arrête ? »"),
        tableau(
          [
            ["Donnée", 2500],
            ["Où est la bonne version ?", 2700],
            ["Qui en répond ? (fonction)", 2200],
            ["Où est-elle recopiée ?", 2340],
          ],
          [
            ...(f.essentielles.length
              ? f.essentielles.map((e) => [e.nom, e.source, e.responsable, e.copies])
              : objets.slice(0, 5).map((o) => [
                  o +
                    " (vu dans " +
                    f.tableaux.filter((t) => t.objet === o).length +
                    " tableau" +
                    (f.tableaux.filter((t) => t.objet === o).length > 1 ? "x" : "") +
                    `)
`,
                  "",
                  "",
                  "",
                ])),
            ...vide(3),
          ],
        ),
        inter("3. Les sujets à situer"),
        para("Lire la question, puis choisir la phrase la plus proche. Demander un exemple récent."),
        ...aDire.flatMap((s) => [
          para([{ t: s.nom + ". ", gras: !0 }, s.question]),
          tableau(
            [
              ["Niveau", 950],
              ["Phrase", 5950],
              ["Exemple ou preuve", 2840],
            ],
            s.niveaux.map((n, i2) => ["☐ " + (i2 + 1), n, ""]),
          ),
        ]),
        inter("4. Trois questions ouvertes"),
        ...[
          "Quelle information est redemandée ou ressaisie le plus souvent ?",
          "Quel tableau, s’il disparaissait demain, bloquerait l’activité ?",
          "Qu’est-ce qu’on n’arrive pas à savoir aujourd’hui, faute de donnée ?",
        ].map((q) =>
          tableau(
            [[q, 9740]],
            [
              [
                `

`,
              ],
            ],
          ),
        ),
        inter("5. Décisions"),
        tableau(
          [
            ["Action", 5200],
            ["Qui", 2500],
            ["Pour quand", 2040],
          ],
          [
            ...V2.plan.slice(0, 3).map((a) => [a.titre, a.qui, ""]),
            [
              `
`,
              "",
              "",
            ],
          ],
        ),
      ],
      { nom: "Trame d’entretien", pied: pied(version) + " Sujets adaptés du Data Maturity Assessment for Government (Royaume-Uni, OGL v3.0)." },
    );
  }
  function syntheseWord(E, nom, version) {
    let F3 = E.fiches,
      L3 = 14500,
      w = Math.floor((L3 - 3300) / Math.max(1, F3.length)),
      conflits = E.declarees.filter((d) => d.etat === "conflit"),
      forts = E.partagees.filter((p) => p.force);
    return word(
      [
        titre("Dossiers au clair : " + (nom || "synthèse")),
        para(
          jour3(Date.now()) +
            ". " +
            pl3(F3.length, "direction réunie", "directions réunies") +
            "." +
            (F3.some((f) => f.exemple) ? " Exemple : données inventées." : ""),
        ),
        ...(tresorsDe(F3).length ? [inter("Les trésors des directions"), para("Des données que les agents jugent utiles à d’autres. Un premier inventaire, venu du terrain."), tableau([["Trésor", 3300], ["À qui il servirait", 2900], ["Pour faire quoi", 4100], ["Ce qui manque encore", 4200]], lignesTresors(F3, !0))] : []),
        inter("En bref"),
        para(
          pl3(E.totaux.fichiers, "fichier", "fichiers") +
            " (" +
            volume(E.totaux.octets) +
            "), " +
            pl3(E.totaux.tableaux, "tableau", "tableaux") +
            ", " +
            pl3(E.totaux.tables, "table de base", "tables de base") +
            ".",
        ),
        ...[
          forts.length &&
            puce([
              { t: pl3(forts.length, "sorte de donnée est tenue", "sortes de données sont tenues") + " à plusieurs endroits, ", gras: !0 },
              "preuve à l’appui : " + forts.map((p) => p.objet.toLowerCase()).join(", ") + ".",
            ]),
          conflits.length &&
            puce([{ t: pl3(conflits.length, "donnée a", "données ont") + " deux sources déclarées ", gras: !0 }, "par des directions différentes."]),
          E.totaux.sensibles &&
            puce([
              { t: pl3(E.totaux.sensibles, "tableau ou table contient", "tableaux ou tables contiennent") + " des données sensibles ou sociales, ", gras: !0 },
              "d’après les titres de colonnes.",
            ]),
        ].filter(Boolean),
        inter("Où en est chaque direction"),
        para(
          "De 1 (au départ) à 5 (maîtrisé). Une étoile : niveau proposé par les constats, pas encore confirmé. Pas de note globale : elle cacherait l’essentiel.",
        ),
        tableau(
          [["Sujet", 3300], ...F3.map((f) => [f.direction || "Sans nom", w])],
          E.matrice.map((s) => [s.nom, ...s.n.map((n) => (n.n ? n.n + (n.dit ? "" : " *") + " " + "●".repeat(n.n) + "○".repeat(5 - n.n) : "à voir"))]),
        ),
        inter("Les données tenues à plusieurs endroits"),
        E.partagees.length
          ? tableau(
              [
                ["Donnée", 2e3],
                ["Directions", 3e3],
                ["Où", 4300],
                ["Preuve", 2700],
                ["Piste pour la référence", 2500],
              ],
              E.partagees.slice(0, 30).map((p) => [
                p.objet,
                p.directions.join(`
`),
                p.items.slice(0, 8).map((x3) => x3.nom + " (" + nb2(x3.lignes) + " lignes)").join(`
`) +
                  (p.items.length > 8
                    ? `
…`
                    : ""),
                preuveDe(p),
                p.piste
                  ? p.piste.nom +
                    `
` +
                    p.piste.direction
                  : "",
              ]),
            )
          : para("Aucune donnée commune repérée."),
        para(
          "« Piste » : la source la plus complète d’après des critères simples (base avant tableau, identifiant présent, nombre de lignes). La décision revient aux directions.",
        ),
        ...(E.declarees.length
          ? [
              inter("Sources et responsables déclarés"),
              tableau(
                [
                  ["Donnée", 2600],
                  ["État", 2200],
                  ["Ce que disent les directions", 9700],
                ],
                E.declarees.map((d) => [
                  d.nom,
                  { conflit: "Deux sources", incomplet: "À compléter", net: "Claire" }[d.etat],
                  d.l.map((e) => e.direction + " : " + (e.source || "source à préciser") + ", " + (e.responsable || "responsable à désigner")).join(`
`),
                ]),
              ),
            ]
          : []),
        ...chapitresPlanWord(E),
        inter("Plan d’action commun"),
        tableau(
          [
            ["", 500],
            ["Action", 5e3],
            ["Utilité", 1300],
            ["Effort", 1200],
            ["Qui", 2900],
            ["Où", 3600],
          ],
          E.actions.map((a, i2) => [
            i2 + 1,
            a.titre,
            UTILE[a.utilite],
            EFFORT[a.effort],
            a.qui,
            a.par.map((x3) => x3[0] + " : " + x3[1]).join(`
`),
          ]),
        ),
        inter("Où l’IA pourrait aider"),
        para("Comparaison entre l’état des données et les conditions de chaque usage, par des règles et des comptages."),
        tableau(
          [["Usage", 3300], ...F3.map((f) => [f.direction || "Sans nom", w])],
          E.usages.map((u) => [
            u.nom,
            ...F3.map((f) => {
              let x3 = u.par.find((p) => p.direction === f.direction);
              return x3
                ? ETATS2[x3.etat] +
                    (x3.etat === "preparer" && x3.manque.length
                      ? `
Manque : ` + x3.manque.join(" ; ")
                      : "")
                : "–";
            }),
          ]),
        ),
        inter("Méthode et limites"),
        ...LIMITES.map(puce),
        puce(SOURCE_SUJETS),
      ],
      { paysage: !0, nom: "Dossiers au clair", pied: pied(version) },
    );
  }
  var preuveDe = (p) => {
    let x3 = p.paires[0];
    return x3
      ? x3.r >= 0.2
        ? "Environ " + Math.round(x3.r * 100) + " % des identifiants de la plus petite liste sont aussi dans l’autre (" + x3.a.nom + " / " + x3.b.nom + ")"
        : "Colonnes semblables (" + x3.a.nom + " / " + x3.b.nom + ")"
      : "Même sujet, sans preuve de recouvrement";
  };
  function dictionnaireCsv(fiches2) {
    let t = [
      [
        "Direction",
        "Source",
        "Tableau ou table",
        "Onglet",
        "Colonne",
        "Nature",
        "Lignes",
        "Remplies (%)",
        "Valeurs différentes",
        "Donnée personnelle (d’après le titre)",
        "Identifiant",
        "Définition (à écrire)",
        "Responsable (à écrire)",
      ],
    ];
    for (let f of fiches2) {
      for (let x3 of f.tableaux)
        for (let c of x3.cols)
          t.push([
            f.direction,
            "Tableau",
            x3.nom,
            c.f,
            c.titre || "(sans titre)",
            NATURES_COLONNE[c.nature] || c.nature,
            c.lignes,
            c.lignes ? Math.round((100 * c.remplies) / c.lignes) : "",
            c.distincts,
            PERSO_NOMS[c.perso] || "",
            c.cle ? "oui" : "",
            "",
            "",
          ]);
      for (let b of f.bases)
        for (let x3 of b.tables)
          for (let c of x3.cols)
            t.push([
              f.direction,
              "Base " + b.nom,
              x3.nom,
              "",
              c.titre,
              c.nature,
              x3.lignes === null ? "" : x3.lignes,
              x3.lignes && c.remplies !== null ? Math.round((100 * c.remplies) / x3.lignes) : "",
              c.distincts === null ? "" : c.distincts,
              PERSO_NOMS[c.perso] || "",
              c.cle ? "oui" : "",
              "",
              "",
            ]);
    }
    return csv(t);
  }
  var catalogueCsv = (E) =>
    csv([
      [
        "Direction",
        "De quoi il s’agit",
        "Source",
        "Tableau ou table",
        "Emplacement",
        "Lignes",
        "Colonnes",
        "Données personnelles",
        "Identifiants communs",
        "Défauts graves",
        "Date la plus récente",
      ],
      ...E.cat.map((x3) => [
        x3.direction,
        x3.objet,
        x3.source,
        x3.nom,
        x3.lieu,
        x3.lignes,
        x3.colonnes,
        x3.perso.map((p) => PERSO_NOMS[p]).join(", "),
        x3.cles.join(", "),
        x3.graves || "",
        court(x3.recent),
      ]),
    ]);
  function anomaliesCsv(resultats2) {
    let t = [["Tableau", "Onglet", "Case ou ligne", "Défaut", "Importance", "Que faire"]],
      IMP = ["", "À regarder", "Gênant", "Fausse les résultats"];
    for (let { chemin, r } of resultats2) {
      for (let f of r.feuilles)
        for (let a of f.anomalies) {
          let R = REGLES[a.regle],
            base2 = [chemin, f.feuille];
          if (!a.adr.length) t.push([...base2, a.col ? "Colonne " + a.col : "Tout l’onglet", R[2] + (a.dit ? " : " + a.dit : ""), IMP[a.poids], R[3]]);
          else
            for (let no of a.adr)
              t.push([...base2, /^[A-Z]{1,3}$/.test(a.col) ? a.col + no : "Ligne " + no + (a.col ? ", colonnes " + a.col : ""), R[2], IMP[a.poids], R[3]]);
          a.adr.length && a.n > a.adr.length && t.push([...base2, "et " + (a.n - a.adr.length) + " autres", R[2], IMP[a.poids], R[3]]);
        }
      for (let a of r.generales) t.push([chemin, "", "Classeur", REGLES[a.regle][2] + " (" + a.n + ")", IMP[a.poids], REGLES[a.regle][3]]);
    }
    return csv(t);
  }
  function constatWord({ racine, l, tableaux: tableaux2, C, resume: resume2, P: P4 = null, cat = [], maintenant = Date.now() }, version) {
    let NOMS = { 3: "À traiter d’abord", 2: "À nettoyer", 1: "À organiser" },
      detail2 = (c) =>
        c.genre === "fichiers"
          ? c.groupes
              .slice(0, 6)
              .map((g) =>
                puce([{ t: g.titre + " : ", gras: !0 }, pl3(g.fichiers.length, "fichier", "fichiers") + ", " + volume(g.o) + (g.note ? ". " + g.note : "")]),
              )
              .concat(c.groupes.length > 6 ? [para("Et " + pl3(c.groupes.length - 6, "autre groupe", "autres groupes") + ".")] : [])
          : c.genre === "tableaux"
            ? c.tableaux.slice(0, 12).map((x3) =>
                puce([
                  { t: x3.t.nom + " : ", gras: !0 },
                  x3.defauts
                    .slice(0, 5)
                    .map((a) => REGLES[a.regle][2].toLowerCase() + " (" + nb2(a.n) + ")")
                    .join(", "),
                ]),
              )
            : c.genre === "colonnes"
              ? c.tableaux.slice(0, 12).map((x3) => puce([{ t: x3.t.nom + " : ", gras: !0 }, x3.colonnes.slice(0, 8).join(", ")]))
              : c.genre === "paires"
                ? c.paires.slice(0, 12).map((p) =>
                    puce([
                      { t: p.a.nom + " et " + p.b.nom + " : ", gras: !0 },
                      pl3(p.communs, "organisme en commun", "organismes en commun") +
                        (p.ecarts.length
                          ? " ; " +
                            p.ecarts
                              .slice(0, 4)
                              .map((e) => e.titre + " (" + nb2(e.n) + " écarts)")
                              .join(", ")
                          : ""),
                    ]),
                  )
                : [para(c.texte || "")];
    return word(
      [
        titre("Constat : " + racine),
        para([{ t: jour3(maintenant) + ". " }, resume2]),
        inter("Ce qui ne va pas"),
        C.liste.length
          ? tableau(
              [
                ["Priorité", 1500],
                ["Nombre", 1e3, "droite"],
                ["Constat", 3400],
                ["Que faire", 3840],
              ],
              C.liste.map((c) => [NOMS[c.niveau], nb2(c.n), c.dit.replace(/^% /, "% ") + (c.o ? " (" + volume(c.o) + ")" : ""), c.faire]),
            )
          : para("Aucun défaut repéré par les règles."),
        inter("Le détail"),
        para("Pour les autres constats, l’outil donne la liste complète en Excel."),
        ...C.liste
          .filter((c) => c.niveau === 3 || /^(copies|versions|echus)$/.test(c.cle))
          .flatMap((c) => [para([{ t: nb2(c.n) + " " + c.dit, gras: !0 }, ". " + c.sens]), ...detail2(c)]),
        ...(voletIA() && C.ia.length
          ? [inter("Avant d’y brancher une IA"), ...C.ia.filter((x3) => !x3.ok).map((x3) => puce([{ t: x3.nom + " : ", gras: !0 }, x3.reste || "à vérifier."]))]
          : []),
        ...(P4 && P4.part !== null
          ? [
              inter("Et après : mettre en ordre"),
              puce([{ t: pl3(P4.maintenant.gestes, "déplacement suffit", "déplacements suffisent") + " pour ranger ce qui sert encore. ", gras: !0 }, pl3(P4.finis.n, "fichier terminé reste", "fichiers terminés restent") + " en place, en lecture seule."]),
              ...(P4.adecider.n ? [puce(pl3(P4.adecider.n, "fichier reste", "fichiers restent") + " à décider avec la direction.")] : []),
              ...(cat.length ? [puce(pl3(cat.filter((t) => !estComplete(t)).length, "fiche de catalogue est", "fiches de catalogue sont") + " à compléter : à quoi sert la donnée, qui en répond, qui peut s’en servir.")] : []),
            ]
          : []),
        ...(C.bons.length ? [inter("Sans défaut repéré"), ...C.bons.map((t) => puce(t))] : []),
        inter("Limites"),
        ...LIMITES.map((t) => puce(t)),
      ],
      { nom: "Constat", pied: pied(version, maintenant) },
    );
  }
  var LISIBLES2 = /^(docx?|docm|dotx?|xlsx?|xlsm|pptx?|od[tsp]|pdf|eml)$/,
    MAX = 25e6,
    MAX_TABLEAU = 8e7,
    MAX_COPIE2 = 3e8,
    AVANCE = 6,
    GROUPES = 60,
    LOT2 = 60,
    ECARTES = /^(~\$|\.)/,
    WORD2 = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    CSV = "text/csv;charset=utf-8",
    jour4 = (t) => (t ? new Date(t).toLocaleDateString("fr-FR") : ""),
    nb3 = (n) => n.toLocaleString("fr-FR"),
    iso2 = () => new Date().toISOString().slice(0, 10),
    S2 = null,
    X2 = null,
    encours = () => S2;
  function arreterConstat() {
    S2 && (S2.lecture = null);
  }
  function fermerConstat() {
    (arreterConstat(), (S2 = null));
  }
  async function empreinte2(o) {
    if (globalThis.crypto && crypto.subtle)
      return [...new Uint8Array(await crypto.subtle.digest("SHA-256", o))].map((b3) => b3.toString(16).padStart(2, "0")).join("");
    let a = 2166136261,
      b = 2654435769;
    for (let x3 of new Uint8Array(o)) ((a = Math.imul(a ^ x3, 16777619)), (b = Math.imul(b + x3, 2246822507) ^ (b >>> 13)));
    return "x" + (a >>> 0) + "-" + (b >>> 0) + "-" + o.byteLength;
  }
  function ouvrirConstat(racine, liste2, outils2, releve = null) {
    if (releve) {
      let K = separerCote(releve.fichiers, (f) => f.c);
      K.cote && (releve = { ...releve, fichiers: K.reste });
      coteLue = K.cote;
    }
    (arreterConstat(),
      (X2 = outils2),
      (S2 = {
        racine,
        liste: liste2,
        releve,
        cote: coteLue,
        fichiers: releve
          ? releve.fichiers
          : liste2.map(([c, f]) => ({ c, o: f.size, m: f.lastModified || 0, p: f.dateConnue || 0, h: f.empreinteConnue || "", scan: f.scanConnu || "" })),
        tableaux: [],
        listes: [],
        paires: [],
        illisibles: [],
        rates: 0,
        lecture: null,
        fini: !!releve,
        choisi: "",
        touche: !1,
        P: null,
        ...(({ plan: p }) => ({ mission: p ? p.mission : null, choix: p ? Object.fromEntries(p.choix) : {} }))(F2.dossiers.find((d) => d.racine === racine) || {}),
      }),
      recalculer2(),
      afficherConstat(),
      releve ? finir2() : lire());
  }
  function recalculer2() {
    ((S2.l = analyser(S2.fichiers, { probable: !!S2.releve })),
      (S2.A = auditer(S2.l)),
      (S2.paires = rapprocher(S2.listes)),
      (S2.C = constats({ A: S2.A, l: S2.l, tableaux: S2.tableaux, paires: S2.paires, droits: S2.releve && S2.releve.droits.lus ? S2.releve.droits : null })));
  }
  async function lire() {
    let moi = S2,
      jeton = {},
      tailles = new Map();
    let deCote = logiciels(S2.fichiers).test;
    ((S2.lecture = jeton),
      S2.fichiers.forEach((f, i2) => {
        f.o > 0 && f.o <= MAX_COPIE2 && !f.h && !deCote(f.c) && tailles.set(f.o, (tailles.get(f.o) || 0) + 1);
      }));
    let jumeau = (f) => tailles.get(f.o) > 1,
      connu = (i2) => S2.liste[i2][1].connu,
      tab = (f) => TABLEAUX.test(extension(f.c)) && !ECARTES.test(f.c.split("/").pop()) && f.o <= MAX_TABLEAU,
      utile = (f) => f.o > 0 && (jumeau(f) || tab(f) || (LISIBLES2.test(extension(f.c)) && f.o <= MAX)),
      file = S2.fichiers
        .map((f, i2) => i2)
        .filter((i2) => !connu(i2) && !deCote(S2.fichiers[i2].c) && utile(S2.fichiers[i2]))
        .sort((a, b) => tab(S2.fichiers[b]) - tab(S2.fichiers[a])),
      t0 = performance.now(),
      fait = 0,
      dernier = 0,
      cout = 0;
    ((S2.total = file.length), dire2(0));
    let un = async (i2) => {
      let x3 = S2.fichiers[i2],
        f = S2.liste[i2][1],
        e = extension(x3.c),
        o;
      try {
        o = await f.arrayBuffer();
      } catch {
        try {
          (await new Promise((r) => setTimeout(r, 400)), (o = await f.arrayBuffer()));
        } catch {
          moi.rates++;
          return;
        }
      }
      if (moi.lecture !== jeton) return;
      jumeau(x3) && (x3.h = await empreinte2(o));
      let u = new Uint8Array(o);
      (LISIBLES2.test(e) && x3.o <= MAX && ((x3.p = datesInternes(x3.c, u).modifie || 0), (x3.scan = natureDe(e, u))),
        /^(docx|docm|odt)$/.test(e) && x3.o <= MAX && (x3.mots = motsDuTexte(e, u)),
        tab(x3) && unTableau(moi, x3, f, u));
    };
    for (let k = 0; k < file.length; k += AVANCE) {
      if (moi.lecture !== jeton) return;
      (await Promise.all(file.slice(k, k + AVANCE).map(un)), (fait = Math.min(file.length, k + AVANCE)));
      let t = performance.now();
      if (t - dernier > 200) {
        if ((dire2(fait, t - t0), await new Promise((r) => setTimeout(r, 0)), t - (moi.vu || 0) > Math.max(900, cout * 12))) {
          let a = performance.now();
          (recalculer2(), gauche(), (cout = performance.now() - a), (moi.vu = performance.now()));
        }
        dernier = t;
      }
    }
    moi.lecture === jeton && finir2();
  }
  function finir2() {
    ((S2.lecture = null),
      (S2.fini = !0),
      recalculer2(),
      planDuConstat(),
      X2.suivre({ A: S2.A, racine: S2.racine, releve: S2.releve, tableaux: S2.tableaux, plan: S2.P && resumerPlan(S2.P, S2.choix), geo: geoDuConstat() }),
      relierCatalogue(),
      gauche(),
      S2.touche ? droite(!0) : choisir(S2.C.liste[0] ? S2.C.liste[0].cle : "bien", !1),
      pied2());
    versLaCarte && ((versLaCarte = !1), etatCarte().arrets.length && ouvrirCarte());
  }
  function unTableau(s, x3, f, o) {
    let nom = x3.c.split("/").pop();
    try {
      let K = lireClasseur(nom, o),
        r = analyserClasseur(nom, K);
      if (!r.feuilles.length) {
        s.illisibles.push([x3.c, "Pas de tableau reconnu : trop peu de lignes, ou une mise en page libre"]);
        return;
      }
      (s.tableaux.push({ chemin: x3.c, t: resumerTableau(x3.c, r, x3.p || f.lastModified || 0), r }), s.listes.push(...listesDe(x3.c, K, r)));
    } catch (e) {
      (e instanceof Illisible && e.etat === "protege" && (x3.scan = "protege"),
        s.illisibles.push([
          x3.c,
          e instanceof Illisible
            ? { protege: "Protégé par un mot de passe", vide: "Fichier vide", gros: "Trop volumineux", ancien: "Format trop ancien" }[e.etat] || e.message
            : "Lecture impossible",
        ]),
        e instanceof Illisible || console.warn("Tableau illisible :", nom, e && e.message));
    }
  }
  function afficherConstat() {
    (X2.page(
      "constat",
      el(
        "div",
        { classe: "cadre" },
        el("section", { classe: "cadre-gauche", id: "gauche", "aria-label": "Le constat" }),
        el("article", { classe: "cadre-droite", id: "droite", tabindex: "-1", "aria-label": "Le détail" }),
        el("footer", { classe: "cadre-pied", id: "cadre-pied" }),
      ),
    ),
      gauche(),
      droite(!0),
      pied2());
  }
  function gauche() {
    let g = $("gauche");
    if (!g) return;
    if (S2.carte && S2.fini) return gaucheCarte();
    let y = g.scrollTop,
      actif = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.cle,
      entier = !!memoire.lire("constat-entier", !1),
      P2 = parts(S2.l),
      n = Math.max(1, P2.reduce((s, x3) => s + x3[2], 0)),
      jeux = S2.fini ? jeuxDuConstat() : [],
      aFaire = jeux.filter((t) => !estComplete(t)).length,
      cote = S2.l.filter((f) => f.genre === "logiciel").length,
      F3 = P2.length
        ? el(
            "div",
            { classe: "part-dossier" },
            el(
              "div",
              { classe: "barre-parts", role: "img", "aria-label": P2.map((x3) => x3[1] + " : " + nb3(x3[2])).join(", ") },
              P2.map((x3) => el("i", { classe: "p-" + x3[0], style: "flex-grow:" + x3[2] / n })),
            ),
            el(
              "ul",
              { classe: "legende-parts" },
              P2.map((x3) => el("li", { classe: "p-" + x3[0] }, el("b", { texte: nb3(x3[2]) }), " " + x3[1].toLowerCase())),
            ),
          )
        : null,
      ligne2 = (cle, c, nombre, texte, sous) =>
        el(
          "li",
          {},
          el(
            "button",
            { type: "button", classe: "constat n" + c, "data-cle": cle, "aria-current": S2.choisi === cle ? "true" : null, surclick: () => choisir(cle, !0) },
            el("b", { texte: nombre }),
            el("span", {}, texte, sous ? el("small", { texte: sous }) : null),
          ),
        ),
      freins = iaDuConstat().filter((x3) => x3.ok === !1).length,
      aVoir = iaDuConstat().filter((x3) => x3.ok === null).length;
    if (
      (g.replaceChildren(
        ...[
          el("header", { classe: "dossier-lu" }, el("h2", { texte: S2.racine }), el("p", { texte: resume(S2.l, S2.tableaux, S2.C) }), F3),
          lignePouls(),
          S2.fini ? ligneCote() : null,
          etapesConstat(),
          ...NIVEAUX.flatMap(([k, t]) => {
            let l = S2.C.liste.filter((c) => c.niveau === k),
              haut = S2.C.liste.some((c) => c.niveau === 3) ? 3 : S2.C.liste.length ? S2.C.liste[0].niveau : 3;
            if (!entier) ((l = k === haut ? (k === 3 ? l : l.slice(0, 3)) : []), (t = "À voir d’abord"));
            return l.length
              ? [
                  el("h3", { classe: "n" + k, texte: t }),
                  el(
                    "ul",
                    { classe: "constats" },
                    l.map((c) => ligne2(c.cle, k, nb3(c.n), c.dit, [c.o ? volume(c.o) : "", c.precision || ""].filter(Boolean).join(", "))),
                  ),
                ]
              : [];
          }),
          S2.fini
            ? bouton("bouton tout-constat", entier ? "Revenir à l’essentiel" : "Voir tout le constat", () => (memoire.ecrire("constat-entier", !entier), gauche(), $("tout-constat").focus({ preventScroll: !0 })), null, { id: "tout-constat", "aria-expanded": String(entier) })
            : null,
          entier && (S2.P || jeux.length) ? el("h3", { classe: "n1", texte: "Et après : mettre en ordre" }) : null,
          entier && (S2.P || jeux.length)
            ? el(
                "ul",
                { classe: "constats" },
                S2.P && S2.P.part !== null
                  ? ligne2("plan", 1, nb3(S2.P.maintenant.gestes), S2.P.maintenant.gestes > 1 ? "déplacements pour tout ranger" : "déplacement pour tout ranger", "le reste ne bouge pas" + (S2.P.adecider.n ? ", " + pluriel(S2.P.adecider.n, "fichier", "fichiers") + " à décider" : ""))
                  : null,
                jeux.length
                  ? ligne2("catalogue", 1, nb3(aFaire || jeux.length), aFaire ? (aFaire > 1 ? "fiches de catalogue à compléter" : "fiche de catalogue à compléter") : "fiches de catalogue complètes", "ce que c’est, qui en répond, qui peut s’en servir")
                  : null,
              )
            : null,
          entier && S2.fini && S2.C.bons.length + (voletIA() ? S2.C.ia.length : 0) + cote ? el("h3", { classe: "n0", texte: "À savoir" }) : null,
          entier && S2.fini
            ? el(
                "ul",
                { classe: "constats" },
                cote ? ligne2("logiciels", 0, nb3(cote), cote > 1 ? "fichiers de logiciels, laissés de côté" : "fichier de logiciel, laissé de côté") : null,
                S2.C.bons.length ? ligne2("bien", 0, nb3(S2.C.bons.length), S2.C.bons.length > 1 ? "points sans défaut" : "point sans défaut") : null,
                voletIA() && S2.C.ia.length
                  ? ligne2(
                      "ia",
                      0,
                      nb3(freins || aVoir),
                      freins ? (freins > 1 ? "obstacles" : "obstacle") + " avant d’y brancher une IA" : "points à vérifier avant d’y brancher une IA",
                    )
                  : null,
                S2.illisibles.length
                  ? ligne2(
                      "illisibles",
                      0,
                      nb3(S2.illisibles.length),
                      S2.illisibles.length > 1 ? "classeurs que l’outil n’a pas pu lire" : "classeur que l’outil n’a pas pu lire",
                    )
                  : null,
              )
            : null,
        ].filter(Boolean),
      ),
      (g.scrollTop = y),
      actif)
    ) {
      let b = g.querySelector('[data-cle="' + actif + '"]');
      b && b.focus({ preventScroll: !0 });
    }
  }
  function choisir(cle, geste) {
    if (geste && S2.carte) return fermerCarte(cle);
    geste && (S2.touche = !0);
    let meme = S2.choisi === cle;
    ((S2.choisi = cle),
      document.querySelectorAll(".constat, .etape-constat[data-cle], .ligne-pouls").forEach((b) => {
        b.dataset.cle === cle ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
      }),
      (!meme || !geste) && droite(!0),
      geste && (document.body.classList.add("lit"), window.innerWidth < 900 && $("droite").focus({ preventScroll: !0 })));
  }
  function droite(neuf) {
    let d = $("droite");
    if (!d) return;
    if (S2.carte && S2.fini) return droiteCarte();
    let c = S2.C.liste.find((x3) => x3.cle === S2.choisi),
      retour = bouton("retour", "Revenir au constat", () => document.body.classList.remove("lit"));
    if (!S2.fini && !S2.touche) {
      d.replaceChildren(
        el(
          "div",
          { classe: "attente" },
          el("h2", { texte: "Lecture en cours" }),
          el("p", { texte: "Les constats arrivent à gauche. On peut déjà cliquer dessus." }),
          el("p", { classe: "note", texte: "Les fichiers sont lus sur ce poste. Rien n’est envoyé, rien n’est modifié." }),
        ),
      );
      return;
    }
    if (!c) {
      let autres = { ia: pourIA, illisibles: nonAudites, logiciels: deLogiciels, plan: S2.P && panneauPlan, catalogue: jeuxDuConstat().length && panneauCatalogue, tresors: panneauTresors, pouls: S2.P && S2.P.rubriques.length && panneauPouls };
      (d.replaceChildren(retour, ...[(autres[S2.choisi] || bien)()].flat()), neuf && (d.scrollTop = 0));
      return;
    }
    let corps = { fichiers: deFichiers, tableaux: deTableaux, colonnes: deColonnes, paires: dePaires, texte: (x3) => [el("p", { texte: x3.texte })] }[c.genre](
      c,
    );
    (d.replaceChildren(
      retour,
      el(
        "header",
        { classe: "tete-constat n" + c.niveau },
        el("h2", {}, el("b", { texte: nb3(c.n) }), " " + c.dit),
        el("p", { texte: c.sens }),
        el("p", { classe: "faire" }, el("b", { texte: "Que faire ? " }), c.faire),
        el("div", { classe: "actions" }, actions(c)),
      ),
      el("div", { classe: "corps-constat" }, corps),
    ),
      neuf && (d.scrollTop = 0));
  }
  function actions(c) {
    let dl = (n, f) => () => {
        (telecharger(n + " " + nomSur(S2.racine, 40) + ".csv", f(), CSV), annoncer("La liste est dans les téléchargements."));
      },
      l = [];
    return (
      c.genre === "fichiers" &&
        c.nettoyer &&
        !S2.releve &&
        l.push(bouton("bouton principal", c.cle === "echus" ? "Préparer le bordereau" : "Préparer le nettoyage", () => X2.nettoyer(S2))),
      c.genre === "fichiers" &&
        l.push(
          bouton(
            "bouton",
            "La liste complète (Excel)",
            dl("Liste " + c.cle, () =>
              csv([
                ["Groupe", "Fichier", "Emplacement", "Poids", "Dernière mise à jour", "Remarque"],
                ...c.groupes.flatMap((g) =>
                  g.fichiers.map((f) => [g.titre, f.nom, S2.racine + "\\" + f.dossiers.join("\\"), volume(f.o), jour4(f.t), f.raison || ""]),
                ),
              ]),
            ),
            "baisser",
          ),
        ),
      c.genre === "tableaux" &&
        l.push(
          bouton(
            "bouton principal",
            "Les cases à corriger (Excel)",
            dl("Cases a corriger", () => anomaliesCsv(c.tableaux.map((x3) => ({ chemin: x3.chemin, r: x3.r })))),
            "baisser",
            { id: "cases" },
          ),
        ),
      c.genre === "paires" &&
        l.push(
          bouton(
            "bouton principal",
            "Les écarts, ligne par ligne (Excel)",
            dl("Ecarts entre listes", () =>
              csv([
                ["Premier tableau", "Second tableau", "Colonne", "Ligne dans le premier", "Ligne dans le second"],
                ...c.paires.flatMap((p) => p.ecarts.flatMap((e) => e.lignes.map(([a, b]) => [p.a.chemin, p.b.chemin, e.titre, e.C + a, e.D + b]))),
              ]),
            ),
            "baisser",
          ),
        ),
      l
    );
  }
  function deFichiers(c) {
    let g = c.groupes,
      peu = g.reduce((s, x3) => s + x3.fichiers.length, 0) <= 12,
      bloc = (x3, ouvert) => {
        let corps = el("div", {}),
          remplir = (n) => {
            corps.replaceChildren(
              ...[
                el(
                  "ul",
                  { classe: "fichiers" },
                  x3.fichiers.slice(0, n).map((f) => unFichier(f, c.nettoyer)),
                ),
                x3.fichiers.length > n ? bouton("bouton", "Afficher la suite (" + nb3(x3.fichiers.length - n) + ")", () => remplir(n + 300)) : null,
              ].filter(Boolean),
            );
          },
          d = el(
            "details",
            { classe: "groupe-constat", open: ouvert },
            el(
              "summary",
              {},
              el("strong", { texte: x3.titre }),
              el("span", { texte: pluriel(x3.fichiers.length, "fichier", "fichiers") + ", " + volume(x3.o) }),
              x3.note ? el("small", { texte: x3.note }) : null,
            ),
            corps,
          );
        return (
          ouvert && remplir(LOT2),
          d.addEventListener("toggle", () => {
            d.open && !corps.firstChild && remplir(LOT2);
          }),
          d
        );
      };
    return [
      ...g.slice(0, GROUPES).map((x3, i2) => bloc(x3, peu || g.length === 1)),
      g.length > GROUPES
        ? el("p", { classe: "note", texte: "Et " + nb3(g.length - GROUPES) + " autres groupes, plus petits : ils sont dans la liste complète." })
        : null,
    ].filter(Boolean);
  }
  var unFichier = (f, dire3) =>
      el(
        "li",
        { classe: "fichier-ligne" },
        el(
          "span",
          { classe: "fichier-nom" },
          el("strong", { texte: f.nom }),
          el("small", { texte: [f.dossiers.join(" › ") || "À la racine", volume(f.o), jour4(f.t)].filter(Boolean).join(", ") }),
          !dire3 || f.genre === "garder" || f.genre === "recent" || !f.raison ? null : el("small", { classe: "raison", texte: f.raison }),
        ),
        S2.releve || S2.liste[f.i][1].connu
          ? null
          : bouton("lien", "Voir", () => X2.voirFichier(S2.liste[f.i][1], f.nom), null, { "aria-label": "Voir " + f.nom }),
      ),
    cases2 = (a) => {
      let c = /^[A-Z]{1,3}$/.test(a.col);
      return a.adr.length
        ? a.adr
            .slice(0, 10)
            .map((n) => (c ? a.col : "ligne ") + n)
            .join(", ") + (a.n > 10 ? " et " + nb3(a.n - 10) + " autres" : "")
        : a.col
          ? "colonne " + a.col
          : "";
    };
  function deTableaux(c) {
    return c.tableaux.slice(0, GROUPES).map((x3, i2) =>
      el(
        "details",
        { classe: "groupe-constat", open: i2 === 0 },
        el(
          "summary",
          {},
          el("strong", { texte: x3.t.nom }),
          el("span", { texte: pluriel(x3.n, "case ou ligne", "cases ou lignes") }),
          el("small", { texte: [x3.chemin.split("/").slice(0, -1).join(" › "), pluriel(x3.t.lignes, "ligne", "lignes")].filter(Boolean).join(", ") }),
        ),
        el(
          "ul",
          { classe: "defauts" },
          x3.defauts.map((a) =>
            el(
              "li",
              { classe: "defaut p" + a.poids },
              el(
                "div",
                {},
                el("strong", { texte: REGLES[a.regle][2] }),
                el("span", { classe: "discret", texte: " " + pluriel(a.n, "fois", "fois") }),
                a.dit ? el("p", { texte: a.dit }) : null,
                el("p", { classe: "cases-adr", texte: [a.feuille && "Onglet « " + a.feuille + " »", cases2(a)].filter(Boolean).join(" : ") }),
              ),
              el("p", { classe: "conseil", texte: REGLES[a.regle][3] }),
            ),
          ),
        ),
        el(
          "div",
          { classe: "actions" },
          bouton("lien", "Tout sur ce tableau", () => X2.detail(x3.t, x3.r)),
        ),
      ),
    );
  }
  function deColonnes(c) {
    return c.tableaux
      .map((x3) =>
        el(
          "div",
          { classe: "groupe-constat plat" },
          el(
            "p",
            { classe: "tete-groupe" },
            el("strong", { texte: x3.t.nom }),
            el("span", { texte: pluriel(x3.t.lignes, "ligne", "lignes") }),
            el("small", { texte: x3.chemin.split("/").slice(0, -1).join(" › ") || "À la racine" }),
          ),
          el("p", { texte: "Colonnes concernées : " + x3.colonnes.slice(0, 12).join(", ") + "." }),
        ),
      )
      .concat(el("p", { classe: "note", texte: "Repérage par le titre des colonnes : une aide, pas un inventaire complet." }));
  }
  function dePaires(c) {
    let lieu = (p) =>
      el(
        "span",
        { classe: "liste-lieu" },
        el("strong", { texte: p.nom }),
        el("small", {
          texte: [p.chemin.split("/").slice(0, -1).join(" › "), p.feuille && "onglet « " + p.feuille + " »", pluriel(p.n, "organisme", "organismes")]
            .filter(Boolean)
            .join(", "),
        }),
      );
    return c.paires
      .slice(0, GROUPES)
      .map((p) =>
        el(
          "div",
          { classe: "groupe-constat plat" },
          el("div", { classe: "face-a-face" }, lieu(p.a), el("span", { classe: "commun" }, el("b", { texte: nb3(p.communs) }), "en commun"), lieu(p.b)),
          p.ecarts.length
            ? el(
                "ul",
                { classe: "ecarts" },
                p.ecarts.slice(0, 8).map((e) =>
                  el(
                    "li",
                    {},
                    el("b", { texte: nb3(e.n) }),
                    el(
                      "span",
                      {},
                      (e.n > 1 ? "écarts sur " : "écart sur ") + "« " + e.titre + " »",
                      el("small", {
                        texte:
                          e.lignes
                            .slice(0, 5)
                            .map(([a, b]) => e.C + a + " et " + e.D + b)
                            .join(" ; ") + (e.n > 5 ? "…" : ""),
                      }),
                    ),
                  ),
                ),
              )
            : el("p", {
                texte: p.comparables
                  ? "Les colonnes communes disent la même chose pour le moment."
                  : "L’un des deux tableaux a plusieurs lignes par organisme : seules les identités sont comparées.",
              }),
        ),
      )
      .concat(
        el("p", {
          classe: "note",
          texte: "Rapprochement par le SIRET, le SIREN ou le code établissement. L’outil montre les cases, il ne dit pas laquelle a raison.",
        }),
      );
  }
  var tableauDe = (h, l) => el("ul", { classe: "conditions" }, l),
    bien = () =>
      el(
        "div",
        {},
        el(
          "header",
          { classe: "tete-constat n0" },
          el("h2", { texte: S2.C.liste.length ? "Ce qui va bien" : "Aucun défaut repéré" }),
          el("p", { texte: "Vérifié par des règles simples : cela ne veut pas dire que tout est juste." }),
        ),
        el(
          "div",
          { classe: "corps-constat" },
          tableauDe(
            "",
            S2.C.bons.map((t) => el("li", { classe: "ok" }, icone("coche"), el("span", { texte: t }))),
          ),
        ),
      );
  /* aux conditions lues dans les fichiers s'ajoutent les deux que le plan et le catalogue peuvent lever */
  function iaDuConstat() {
    if (!S2.C.ia.length || !S2.fini) return S2.C.ia;
    let jeux = jeuxDuConstat(),
      manque = jeux.filter((t) => !estComplete(t)).length,
      l = S2.C.ia.filter((x3) => x3.ok !== null);
    return [
      ...l,
      ...(jeux.length ? [{ nom: "Des données décrites au catalogue", ok: !manque, reste: manque ? pluriel(manque, "fiche sans responsable, sans accès ou sans usage défini.", "fiches sans responsable, sans accès ou sans usage défini.") : "" }] : []),
      ...(S2.P ? [{ nom: "Un rangement commun, validé", ok: null, reste: pluriel(S2.P.maintenant.gestes, "déplacement proposé", "déplacements proposés") + ". À faire valider par la direction et les Archives." }] : []),
      ...S2.C.ia.filter((x3) => x3.ok === null),
    ];
  }
  var deLogiciels = () => {
    let L4 = logiciels(S2.fichiers).dossiers;
    return el(
      "div",
      {},
      el(
        "header",
        { classe: "tete-constat n0" },
        el("h2", { texte: "Des logiciels rangés parmi les documents" }),
        el("p", { texte: "Bibliothèques, extensions, code : l’outil ne les ouvre pas, ne les compte pas et ne propose jamais de les supprimer. Retirer un seul de ces fichiers peut casser le logiciel." }),
        el("p", { classe: "faire" }, el("b", { texte: "Que faire ? " }), "Demander à la DSI si ces logiciels ont leur place dans ce dossier."),
      ),
      el(
        "div",
        { classe: "corps-constat" },
        el("ul", { classe: "fichiers" }, L4.slice(0, 60).map(([c, n]) => el("li", { classe: "fichier-ligne" }, el("span", { classe: "fichier-nom" }, el("strong", { texte: c.split("/").pop() }), el("small", { texte: (c.split("/").slice(0, -1).join(" › ") || "À la racine") + ", " + pluriel(n, "fichier", "fichiers") }))))),
        L4.length > 60 ? el("p", { classe: "note", texte: "Et " + nb3(L4.length - 60) + " autres dossiers." }) : null,
      ),
    );
  };
  function pourIA() {
    return el(
      "div",
      {},
      el(
        "header",
        { classe: "tete-constat n0" },
        el("h2", { texte: "Avant d’y brancher une IA" }),
        el("p", {
          texte: "Une IA qui lit ce dossier répond avec ce qu’elle y trouve, y compris la mauvaise version. Une IA qui agit seule amplifie chaque défaut.",
        }),
        el(
          "p",
          { classe: "faire" },
          el("b", { texte: "Que faire ? " }),
          "Lever les obstacles marqués d’une croix. Les points d’interrogation se vérifient avec des personnes : l’outil ne peut pas les voir.",
        ),
      ),
      el(
        "div",
        { classe: "corps-constat" },
        tableauDe(
          "",
          iaDuConstat().map((x3) =>
            el(
              "li",
              { classe: x3.ok ? "ok" : x3.ok === null ? "voir" : "non" },
              x3.ok === null ? el("b", { classe: "signe", texte: "?", "aria-label": "À vérifier" }) : icone(x3.ok ? "coche" : "croix"),
              el("span", {}, el("strong", { texte: x3.nom }), x3.reste ? el("small", { texte: x3.reste }) : null),
            ),
          ),
        ),
      ),
    );
  }
  var nonAudites = () =>
    el(
      "div",
      {},
      el(
        "header",
        { classe: "tete-constat n0" },
        el("h2", { texte: "Classeurs non lus" }),
        el("p", { texte: "L’outil dit ce qu’il n’a pas pu lire, pour que personne ne les croie sans défaut." }),
      ),
      el(
        "div",
        { classe: "corps-constat" },
        el(
          "ul",
          { classe: "fichiers" },
          S2.illisibles
            .slice(0, 200)
            .map(([c, x3]) =>
              el(
                "li",
                { classe: "fichier-ligne" },
                el(
                  "span",
                  { classe: "fichier-nom" },
                  el("strong", { texte: c.split("/").pop() }),
                  el("small", { texte: c.split("/").slice(0, -1).join(" › ") + ". " + x3 }),
                ),
              ),
            ),
        ),
      ),
    );
  /* ---- 0.12.0 : la carte du nettoyage (RG-99 à RG-106).
     Les dossiers sont des quartiers, les fichiers des bâtiments. Rien ici ne touche aux fichiers. */
  Object.assign(TRACES, {
    bouclier: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2.2 2.2L15.5 10",
    boite: "M4 8h16v12H4zM3 4h18v4H3zM10 12h4",
    question: "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
    crayon: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
    plan: "M9 4 4 6v14l5-2 6 2 5-2V4l-5 2zM9 4v14M15 6v14",
    drapeau: "M6 21V4M6 5h11l-2.5 3.5L17 12H6",
    plus: "M12 5v14M5 12h14",
    moins: "M5 12h14",
    cadrer: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
    fleche: "M12 3l7 17-7-4-7 4z",
  });
  var CALQUES = {
      proteger: { nom: "À protéger", ic: "bouclier", sens: "données de personnes, sécurité des lieux" },
      supprimer: { nom: "À supprimer", ic: "balai", sens: "copies, anciennes versions, restes" },
      archives: { nom: "À voir avec les Archives", ic: "boite", sens: "durée de conservation dépassée" },
      decider: { nom: "À décider", ic: "question", sens: "l’outil ne sait pas s’il faut les garder" },
      corriger: { nom: "À corriger", ic: "crayon", sens: "tableaux faux, PDF sans texte, noms muets" },
    },
    ORDRE_CALQUES = Object.keys(CALQUES),
    /* constat : [calque, un, des, geste]. L'ordre compte : un fichier n'est compté qu'une fois, pour le geste le plus important. */
    TACHES = {
      dossiers: ["proteger", "dossier à protéger", "dossiers à protéger", "Demander à la DSI qui peut l’ouvrir, et réduire la liste si besoin."],
      pieces: ["proteger", "pièce personnelle", "pièces personnelles", "Mettre dans un espace réservé, ou supprimer ce qui ne sert plus."],
      sensibles: ["proteger", "tableau avec des données sensibles", "tableaux avec des données sensibles", "Vérifier qui peut l’ouvrir. En parler au délégué à la protection des données."],
      copies: ["supprimer", "copie exacte", "copies exactes", "Supprimer : l’original reste en place."],
      techniques: ["supprimer", "fichier vide ou technique", "fichiers vides ou techniques", "Supprimer, documents fermés."],
      versions: ["supprimer", "ancienne version", "anciennes versions", "Vérifier la version gardée, puis supprimer."],
      echus: ["archives", "fichier à la durée dépassée", "fichiers à la durée dépassée", "Ne rien supprimer tout de suite : préparer le bordereau, attendre le visa des Archives."],
      decider: ["decider", "fichier à décider", "fichiers à décider", "Passer en revue : garder, déplacer ou supprimer."],
      erreurs: ["corriger", "tableau aux résultats faux", "tableaux aux résultats faux", "Corriger les cases indiquées dans le constat."],
      scans: ["corriger", "PDF sans texte", "PDF sans texte", "Refaire en « PDF avec texte » ce qui sert encore."],
      formats: ["corriger", "fichier au format ancien", "fichiers au format ancien", "Enregistrer au format actuel ce qui se conserve."],
      noms: ["corriger", "nom qui ne dit rien", "noms qui ne disent rien", "Renommer : date, objet, version."],
    },
    /* RG-118 : à quoi sert le geste, en une ligne. Pour l'usager et pour l'équipe. */
    UTILITE = {
      dossiers: "ces informations restent entre les personnes qui en ont besoin.",
      pieces: "un RIB ou un certificat ne regarde que la personne et l’agent qui la suit.",
      sensibles: "ces données protègent des personnes. Les garder à l’abri, c’est garder leur confiance.",
      copies: "avec un seul exemplaire, chacun ouvre le bon document du premier coup.",
      techniques: "la recherche montre l’essentiel, sans le bruit.",
      versions: "la même question reçoit la même réponse, d’un site à l’autre.",
      echus: "un document périmé peut donner une réponse périmée.",
      decider: "décider une fois évite à chacun de se reposer la question.",
      erreurs: "un total faux devient une réponse fausse, pour un élu comme pour un habitant.",
      scans: "le contenu d’un PDF image ne se cherche pas : il reste invisible.",
      formats: "un vieux format peut finir par ne plus s’ouvrir, le jour où une personne en a besoin.",
      noms: "avec un nom clair, le dossier avance même si un collègue est absent.",
    },
    /* ce que le dossier a gagné, à l'arrivée */
    GAINS = [
      [["dossiers", "pieces", "sensibles"], "dossier ou document mis à l’abri", "dossiers ou documents mis à l’abri"],
      [["copies"], "copie de moins : un seul exemplaire à trouver", "copies de moins : un seul exemplaire à trouver"],
      [["versions"], "ancienne version de moins : la bonne est la seule", "anciennes versions de moins : la bonne est la seule"],
      [["techniques"], "fichier inutile de moins", "fichiers inutiles de moins"],
      [["echus"], "document périmé, signalé aux Archives", "documents périmés, signalés aux Archives"],
      [["decider"], "décision prise", "décisions prises"],
      [["erreurs"], "tableau juste de plus", "tableaux justes de plus"],
      [["scans"], "PDF que la recherche peut lire", "PDF que la recherche peut lire"],
      [["formats"], "fichier sauvé d’un vieux format", "fichiers sauvés d’un vieux format"],
      [["noms"], "nom clair de plus", "noms clairs de plus"],
    ],
    AVENUES = [15, 9, 5, 3, 1.8],
    BANDEAUX = [0, 25, 19, 12, 8, 5];
  function preparerCarte(l, C, racine) {
    let quoi = new Array(l.length).fill(""),
      chemins = null,
      gardes = [];
    for (let k of Object.keys(TACHES)) {
      let c = C.liste.find((x3) => x3.cle === k);
      if (!c) continue;
      if (k === "dossiers") {
        gardes = c.groupes;
        continue;
      }
      let fs = c.genre === "fichiers" ? c.groupes.flatMap((g) => g.fichiers) : c.tableaux.map((x3) => (chemins = chemins || new Map(l.map((f) => [f.c, f]))).get(x3.chemin));
      for (let f of fs) f && !quoi[f.i] && f.genre !== "logiciel" && (quoi[f.i] = k);
    }
    let par = new Map(),
      neuf = (nom, parent) => {
        let n = { nom, parent, chemin: parent ? (parent.chemin ? parent.chemin + "/" : "") + nom : "", z: parent ? parent.z + 1 : 0, enfants: new Map(), propres: [], n: 0, o: 0, enTrop: 0, garde: null };
        return (par.set(n.chemin, n), n);
      },
      r = neuf(racine, null);
    l.forEach((f, i) => {
      if (f.genre === "logiciel") return;
      let n = r,
        trop = /^(copies|techniques)$/.test(quoi[i]) ? 1 : 0,
        compte = () => (n.n++, (n.o += f.o || 0), (n.enTrop += trop));
      compte();
      for (let d of f.dossiers) {
        let e = n.enfants.get(d);
        (e || ((e = neuf(d, n)), n.enfants.set(d, e)), (n = e), compte());
      }
      n.propres.push(i);
    });
    /* un logiciel n'est pas dessiné, mais son dossier n'est jamais « à supprimer en entier » */
    l.forEach((f) => {
      if (f.genre !== "logiciel") return;
      let n = r;
      n.cache = !0;
      for (let d of f.dossiers) if ((n = n.enfants.get(d))) n.cache = !0;
        else break;
    });
    /* « A › B › C » sans rien d'autre dedans : un seul quartier */
    let replier = (n) => {
      while (n.parent && n.enfants.size === 1 && !n.propres.length) {
        let [e] = n.enfants.values();
        /* le dossier du dessus contient aussi un logiciel : ne pas les confondre */
        if (n.cache && !e.cache) break;
        ((n.nom += " › " + e.nom), (n.chemin = e.chemin), (n.enfants = e.enfants), (n.propres = e.propres), par.set(e.chemin, n));
        for (let x3 of n.enfants.values()) x3.parent = n;
      }
      for (let e of n.enfants.values()) ((e.z = n.z + 1), replier(e));
    };
    replier(r);
    for (let g of gardes) {
      let n = par.get(g.chemin);
      if (n) {
        n.garde = g;
        for (let p = n; p; p = p.parent) p.aGarde = !0;
      }
    }
    return { r, l, quoi, par, gardes, dessines: r.n };
  }
  /* des rectangles proches du carré, posés par bandes */
  function carreler(poids2, x, y, w, h) {
    let total = poids2.reduce((a, b) => a + b, 0) || 1,
      aire = poids2.map((p) => (p / total) * w * h),
      sortie = [],
      i2 = 0;
    while (i2 < aire.length) {
      let cote = Math.min(w, h) || 1e-9,
        somme = 0,
        j = i2,
        pire = Infinity;
      while (j < aire.length) {
        let s = somme + aire[j],
          p = Math.max((cote * cote * aire[i2]) / (s * s), (s * s) / (cote * cote * aire[j]));
        if (p > pire && j > i2) break;
        ((pire = p), (somme = s), j++);
      }
      let e = j >= aire.length ? Math.max(w, h) : somme / cote,
        q = 0;
      for (let k = i2; k < j; k++) {
        let c = k === j - 1 ? cote - q : aire[k] / (somme / cote);
        (sortie.push(w >= h ? { x, y: y + q, w: e, h: c } : { x: x + q, y, w: c, h: e }), (q += c));
      }
      (w >= h ? ((x += e), (w -= e)) : ((y += e), (h -= e)), (i2 = j));
    }
    return sortie;
  }
  function disposerCarte(n, x, y, w, h) {
    let b = n.z ? Math.min(BANDEAUX[Math.min(n.z, 5)], h * 0.24) : 0,
      g = Math.min(AVENUES[Math.min(n.z, 4)], Math.min(w, h) * 0.07),
      haut = Math.max(b, g / 2),
      items = [...n.enfants.values()].sort((a, c) => c.n - a.n || (a.nom < c.nom ? -1 : 1));
    Object.assign(n, { x, y, w, h, b, g, rues: null, lot: null });
    n.propres.length && ((n.lot = { de: n, parent: n, n: n.propres.length }), items.push(n.lot));
    items.sort((a, c) => c.n - a.n);
    n.items = items;
    let zone = (n.zone = { x: x + g / 2, y: y + haut, w: w - g, h: h - haut - g / 2 });
    carreler(
      items.map((i2) => Math.pow(i2.n, 0.7)),
      zone.x,
      zone.y,
      zone.w,
      zone.h,
    ).forEach((s, k) => {
      let i2 = items[k],
        e = Math.min(g / 2, s.w * 0.2, s.h * 0.2);
      ((i2.s = s), i2.de ? Object.assign(i2, { x: s.x + e, y: s.y + e, w: s.w - 2 * e, h: s.h - 2 * e }) : disposerCarte(i2, s.x + e, s.y + e, s.w - 2 * e, s.h - 2 * e));
    });
    if (n.lot) {
      let L2 = n.lot;
      ((L2.cols = Math.max(1, Math.round(Math.sqrt((L2.n * L2.w) / (L2.h || 1))))), (L2.rangs = Math.ceil(L2.n / L2.cols)));
    }
  }
  /* les rues d'un quartier : les bords des parcelles. Une porte par parcelle, une grille pour le quartier. */
  function ruesDe(n) {
    if (n.rues) return n.rues;
    let N = [],
      par = new Map(),
      noeud = (x, y) => {
        let k = x.toFixed(4) + "|" + y.toFixed(4),
          i2 = par.get(k);
        return (i2 === void 0 && ((i2 = N.length), N.push({ x, y, v: [] }), par.set(k, i2)), i2);
      },
      S3 = n.items.map((i2) => i2.s);
    for (let i2 of n.items) {
      let s = i2.s;
      (noeud(s.x, s.y), noeud(s.x + s.w, s.y), noeud(s.x, s.y + s.h), noeud(s.x + s.w, s.y + s.h), (i2.porte = noeud(s.x + s.w / 2, s.y + s.h)));
    }
    let z = n.zone;
    (noeud(z.x, z.y + z.h), noeud(z.x + z.w, z.y + z.h), (n.grille = noeud(z.x + z.w / 2, z.y + z.h)));
    let relier = (axe, autre, L2, H2) => {
      let lignes = new Map();
      N.forEach((p, i2) => {
        let k = p[axe].toFixed(3);
        (lignes.has(k) || lignes.set(k, []), lignes.get(k).push(i2));
      });
      for (let l of lignes.values()) {
        l.sort((a, b) => N[a][autre] - N[b][autre]);
        for (let i2 = 1; i2 < l.length; i2++) {
          let a = N[l[i2 - 1]],
            b = N[l[i2]],
            v = a[axe],
            e = 1e-3,
            mur = S3.some((s) => s[axe] + e < v && v < s[axe] + s[H2] - e && Math.max(a[autre], s[autre]) + e < Math.min(b[autre], s[autre] + s[L2]));
          mur || (a.v.push(l[i2]), b.v.push(l[i2 - 1]));
        }
      }
    };
    (relier("y", "x", "w", "h"), relier("x", "y", "h", "w"));
    return (n.rues = N);
  }
  function parLesRues(n, a, b) {
    let N = ruesDe(n),
      d = new Float64Array(N.length).fill(Infinity),
      d2 = new Int32Array(N.length).fill(-1),
      tas = [[0, a]],
      monter = (i2) => {
        for (; i2; ) {
          let p = (i2 - 1) >> 1;
          if (tas[p][0] <= tas[i2][0]) break;
          (([tas[p], tas[i2]] = [tas[i2], tas[p]]), (i2 = p));
        }
      },
      retirer = () => {
        let t = tas[0],
          f = tas.pop();
        if (tas.length) {
          tas[0] = f;
          for (let i2 = 0; ; ) {
            let g = 2 * i2 + 1,
              m = g + 1 < tas.length && tas[g + 1][0] < tas[g][0] ? g + 1 : g;
            if (m >= tas.length || tas[m][0] >= tas[i2][0]) break;
            (([tas[m], tas[i2]] = [tas[i2], tas[m]]), (i2 = m));
          }
        }
        return t;
      };
    d[a] = 0;
    while (tas.length) {
      let [c, u] = retirer();
      if (u === b) break;
      if (c > d[u]) continue;
      for (let v of N[u].v) {
        let e = c + Math.abs(N[u].x - N[v].x) + Math.abs(N[u].y - N[v].y) + 0.01;
        e < d[v] && ((d[v] = e), (d2[v] = u), tas.push([e, v]), monter(tas.length - 1));
      }
    }
    let l = [];
    if (d[b] === Infinity) return [N[a], N[b]];
    for (let u = b; u >= 0; u = d2[u]) l.push(N[u]);
    return l.reverse();
  }
  /* où finit la rue : à la porte du dossier, ou de ses seuls fichiers quand il a aussi des sous-dossiers */
  var enBloc = (a) => a.entier || a.epars || (a.garde && !a.fichiers.length),
    cibleDe = (a) => (a.noeud.lot && a.noeud.items.length > 1 && !enBloc(a) ? a.noeud.lot : a.noeud);
  /* de la porte d'un dossier à celle d'un autre ; sans départ, depuis l'entrée du partage */
  function cheminCarte(T2, a, b) {
    let lignee = (n) => {
        let l = [];
        for (; n; n = n.parent) l.unshift(n);
        return l;
      },
      A = a ? lignee(a) : [T2.r],
      B = lignee(b),
      k = 0;
    while (k < A.length && k < B.length && A[k] === B[k]) k++;
    let P2 = A[k - 1],
      points2 = [],
      porte = (n) => (ruesDe(n.parent), n.porte),
      grille = (n) => (ruesDe(n), n.grille);
    for (let i2 = A.length - 1; i2 > k; i2--) points2.push(...parLesRues(A[i2 - 1], porte(A[i2]), grille(A[i2 - 1])));
    let sortie = A[k],
      entree = B[k];
    if (sortie && entree) points2.push(...parLesRues(P2, porte(sortie), porte(entree)));
    else if (entree) (a && a.parent && points2.push(ruesDe(a.parent)[porte(a)]), points2.push(...parLesRues(P2, grille(P2), porte(entree))));
    else if (sortie) (points2.push(...parLesRues(P2, porte(sortie), grille(P2))), b.parent && points2.push(ruesDe(b.parent)[porte(b)]));
    for (let i2 = k + 1; i2 < B.length; i2++) points2.push(...parLesRues(B[i2 - 1], grille(B[i2 - 1]), porte(B[i2])));
    let net = [];
    for (let { x, y } of points2) {
      let u = net[net.length - 1],
        v = net[net.length - 2];
      if (u && Math.abs(u.x - x) + Math.abs(u.y - y) < 1e-4) continue;
      v && ((Math.abs(v.x - u.x) < 1e-3 && Math.abs(u.x - x) < 1e-3) || (Math.abs(v.y - u.y) < 1e-3 && Math.abs(u.y - y) < 1e-3)) && net.pop();
      net.push({ x, y });
    }
    return net;
  }
  /* RG-101 : un arrêt = un dossier où l'on fait tout d'un coup */
  function arretsCarte(T2, actifs) {
    let { r, l, quoi } = T2,
      calque = (i2) => (quoi[i2] ? TACHES[quoi[i2]][0] : ""),
      faire = (n, fichiers2, plus = {}) => ({ noeud: n, fichiers: fichiers2, ...plus }),
      tous = (n) => [...n.propres, ...[...n.enfants.values()].flatMap(tous)],
      visite = (n) => {
        if (n.z && n.n > 1 && n.enTrop === n.n && !n.aGarde && !n.cache && actifs.has("supprimer")) return [faire(n, tous(n), { entier: !0 })];
        let mien = n.propres.filter((i2) => actifs.has(calque(i2))),
          sous = [...n.enfants.values()].flatMap(visite),
          /* un bordereau vaut pour tout un grand dossier : un seul arrêt, même si les fichiers sont dispersés */
          purs = n.z ? sous.filter((a) => !a.entier && !a.noeud.garde && a.fichiers.every((i2) => calque(i2) === "archives")) : [],
          bordereau = purs.length > 1 ? [faire(n, purs.flatMap((a) => a.fichiers), { epars: purs.reduce((s, a) => s + (a.epars || 1), 0) })] : [],
          miens = bordereau.length && mien.length && !n.garde && mien.every((i2) => calque(i2) === "archives");
        if (miens) (bordereau[0].fichiers.push(...mien), (mien = []));
        bordereau.length && (sous = sous.filter((a) => !purs.includes(a)));
        let petits = sous.filter((a) => !a.entier && !a.noeud.garde && a.fichiers.length <= 4 && a.fichiers.every((i2) => calque(i2) !== "proteger")),
          somme = petits.reduce((s, a) => s + a.fichiers.length, mien.length);
        if (n.z && petits.length > 2 && somme <= 20)
          return [faire(n, [...mien, ...petits.flatMap((a) => a.fichiers)], { epars: petits.reduce((s, a) => s + (a.epars || 1), 0) }), ...bordereau, ...sous.filter((a) => !petits.includes(a))];
        return [...(mien.length || (n.garde && actifs.has("proteger")) ? [faire(n, mien)] : []), ...bordereau, ...sous];
      },
      sortie = visite(r);
    /* un dossier à protéger dont tout est en double reste d'abord à protéger */
    for (let a of sortie) {
      let m = new Map(),
        n = a.noeud;
      for (let i2 of a.fichiers) (m.has(quoi[i2]) || m.set(quoi[i2], []), m.get(quoi[i2]).push(l[i2]));
      a.garde = actifs.has("proteger") ? n.garde : null;
      a.taches = Object.keys(TACHES)
        .filter((k) => m.has(k))
        .map((k) => ({ cle: k, fichiers: m.get(k) }));
      a.calque = a.garde ? "proteger" : ORDRE_CALQUES.find((c) => a.taches.some((t) => TACHES[t.cle][0] === c));
      a.fort = a.taches.filter((t) => TACHES[t.cle][0] === a.calque).reduce((s, t) => s + t.fichiers.length, 0);
      a.gain = a.taches.filter((t) => TACHES[t.cle][0] === "supprimer").reduce((s, t) => s + poids(t.fichiers), 0);
      a.cle = jetonDe(n.chemin + "|" + (a.garde ? "g" : "") + a.fichiers.map((i2) => l[i2].n + l[i2].o).join("|"));
      a.nom = n.parent ? n.nom : "À l’entrée du partage";
      a.lieu = n.parent && n.parent.parent ? n.parent.chemin.split("/").join(" › ") : "";
    }
    return sortie;
  }
  /* l'avancement se garde sans aucun nom : une empreinte par arrêt */
  function jetonDe(t) {
    let a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (let i2 = 0; i2 < t.length; i2++) {
      let c = t.charCodeAt(i2);
      ((a = Math.imul(a ^ c, 2654435761)), (b = Math.imul(b ^ c, 1597334677)));
    }
    return ((a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)), (b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)), (4294967296 * (2097151 & b) + (a >>> 0)).toString(36));
  }
  /* RG-102 : trois itinéraires */
  var ITINERAIRES = [
    ["urgent", "Le plus urgent"],
    ["place", "Le plus de place"],
    ["quartier", "Un dossier à la fois"],
  ];
  function ordonnerArrets(l, mode) {
    let tete = (a) => {
        let n = a.noeud;
        while (n.parent && n.parent.parent) n = n.parent;
        return n;
      },
      rang = (a) => ORDRE_CALQUES.indexOf(a.calque),
      urgent = (a, b) => rang(a) - rang(b) || !!b.garde - !!a.garde || b.fort - a.fort || b.gain - a.gain || (a.noeud.chemin < b.noeud.chemin ? -1 : 1);
    if (mode === "place") return [...l].sort((a, b) => b.gain - a.gain || urgent(a, b));
    if (mode === "quartier") {
      let q = new Map();
      l.forEach((a, i2) => {
        let t = tete(a);
        (q.has(t) || q.set(t, { n: 0, l: [] }), (q.get(t).n += a.fichiers.length + (a.garde ? 1 : 0)), q.get(t).l.push(a));
      });
      return [...q.values()].sort((a, b) => b.n - a.n).flatMap((x3) => x3.l);
    }
    return [...l].sort(urgent);
  }
  function detailArret(a) {
    let l = a.taches.map((t) => pluriel(t.fichiers.length, TACHES[t.cle][1], TACHES[t.cle][2]));
    return (a.garde ? ["accès à vérifier", ...l] : l).join(", ");
  }
  function consigneArret(a) {
    let n = a.fort,
      k = a.taches.filter((t) => TACHES[t.cle][0] === a.calque);
    if (a.garde) return "Vérifier qui peut ouvrir ce dossier";
    if (a.entier) return "Supprimer le dossier entier : " + (a.taches.some((t) => t.cle === "copies") ? "tout y est en double" : "rien d’utile dedans");
    let seul = k.length === 1 ? pluriel(n, TACHES[k[0].cle][1], TACHES[k[0].cle][2]) : "";
    return {
      proteger: () => "Mettre à l’abri " + (seul || pluriel(n, "fichier", "fichiers")),
      supprimer: () => "Supprimer " + (seul || pluriel(n, "fichier", "fichiers") + " en trop"),
      archives: () => "Préparer le bordereau de " + pluriel(n, "fichier", "fichiers"),
      decider: () => "Décider du sort de " + pluriel(n, "fichier", "fichiers"),
      corriger: () => "Corriger " + (seul && !/^nom/.test(seul.replace(/^\S+\s/, "")) ? seul : pluriel(n, "fichier", "fichiers")),
    }[a.calque]();
  }
  /* ---- la vue : une carte à droite, l'itinéraire à gauche */
  var sobre2 = () => document.documentElement.dataset.mouvement === "sobre" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches),
    encre = {},
    versLaCarte = !1,
    couleursCarte = () => {
      let d = document.documentElement,
        k = [d.dataset.theme, d.dataset.couleur, d.dataset.contraste].join("|");
      if (encre.k === k) return encre;
      let s = getComputedStyle(d),
        v = (n) => s.getPropertyValue("--v-" + n).trim();
      encre = { k, police: getComputedStyle(document.body).fontFamily };
      for (let n of ["campagne", "avenue", "rue", "ilot", "bati", "parc", "parc-rue", "parc-bati", "texte", "halo", "route", "route-bord", "route-faite", "alerte", ...ORDRE_CALQUES]) encre[n] = v(n);
      return encre;
    };
  function etatCarte() {
    let T2 = S2.T;
    if (T2 && T2.l === S2.l) return T2;
    let ancien = memoire.lire("trajet", null);
    T2 = S2.T = {
      l: S2.l,
      M: preparerCarte(S2.l, S2.C, S2.racine),
      actifs: T2 ? T2.actifs : new Set(["proteger", "supprimer", "archives", "decider"]),
      mode: T2 ? T2.mode : "urgent",
      long: T2 ? T2.long : 10,
      fait: new Set((ancien && ancien.faits) || []),
      saute: new Set(),
      temps: [],
      guide: !1,
      fini: !1,
      pos: 0,
      vue: null,
      choisi: null,
    };
    return (refaireArrets(), T2);
  }
  function refaireArrets() {
    let T2 = S2.T;
    T2.arrets = arretsCarte(T2.M, T2.actifs);
    T2.saute.clear();
    /* combien par calque, tous calques confondus : la légende ne change pas quand on en masque un */
    T2.combien = {};
    for (let c of ORDRE_CALQUES) T2.combien[c] = { n: 0, o: 0 };
    T2.M.quoi.forEach((k, i2) => {
      if (!k) return;
      let c = T2.combien[TACHES[k][0]];
      (c.n++, (c.o += S2.l[i2].o || 0));
    });
    T2.combien.proteger.dossiers = T2.M.gardes.length;
    tracerTrajet();
  }
  /* ce qui reste à faire, dossier par dossier : un quartier sans rien à faire devient un parc */
  function compterCarte() {
    let T2 = S2.T,
      { M: M2 } = T2,
      vif = (T2.vif = new Array(S2.l.length).fill(""));
    T2.reste = { n: 0, gain: 0, arrets: 0 };
    let gardes = new Set();
    /* seuls : quand un écran ne veut montrer que certains fichiers */
    if (T2.seuls) for (let i2 of T2.seuls) vif[i2] = TACHES[M2.quoi[i2]][0];
    else for (let a of T2.arrets) {
      if (T2.fait.has(a.cle)) continue;
      (T2.reste.arrets++, (T2.reste.n += a.fichiers.length), (T2.reste.gain += a.gain), a.garde && gardes.add(a.noeud));
      for (let i2 of a.fichiers) vif[i2] = TACHES[M2.quoi[i2]][0];
    }
    let rang = (i2) => (vif[i2] ? ORDRE_CALQUES.indexOf(vif[i2]) : 9),
      v = (n) => {
        n.alerte = gardes.has(n);
        let r = n.alerte ? 1 : 0;
        T2.seuls || n.propres.sort((a, b) => rang(a) - rang(b) || a - b);
        if (n.lot) {
          let q = {};
          n.lot.reste = 0;
          for (let i2 of n.propres) vif[i2] && (n.lot.reste++, (q[vif[i2]] = (q[vif[i2]] || 0) + 1));
          n.lot.parts = q;
        }
        for (let i2 of n.propres) vif[i2] && r++;
        for (let e of n.enfants.values()) r += v(e);
        return (n.reste = r);
      };
    v(M2.r);
    T2.reste.gardes = gardes.size;
  }
  function tracerTrajet() {
    let T2 = S2.T;
    T2.trajet = ordonnerArrets(
      T2.arrets.filter((a) => !T2.fait.has(a.cle) && !T2.saute.has(a.cle)),
      T2.mode,
    ).slice(0, T2.long);
    ((T2.pos = 0), (T2.legs = null), (T2.guide = !1), (T2.fini = !1), (T2.passe = new Set()), (T2.temps = []));
    compterCarte();
  }
  function ouvrirCarte() {
    etatCarte();
    ((S2.carte = !0), (S2.touche = !0));
    document.body.classList.add("lit");
    (gauche(), droite(!0));
    let h2 = document.querySelector(".tete-carte h2");
    h2 && h2.focus({ preventScroll: !0 });
  }
  function fermerCarte(cle) {
    ((S2.carte = !1), S2.T && cancelAnimationFrame(S2.T.vol));
    document.body.classList.remove("lit");
    let c = document.querySelector(".cadre");
    c && c.classList.remove("en-carte");
    (gauche(), cle ? ((S2.choisi = null), choisir(cle, !0)) : droite(!0));
    let b = $("vers-carte");
    !cle && b && b.focus();
  }
  /* ---- dessiner */
  function peindreCarte(ctx, T2, vue2, w, h, { texte = !0, epais = 1 } = {}) {
    let c = couleursCarte(),
      { k, tx, ty } = vue2,
      M2 = T2.M,
      l = S2.l,
      vif = T2.vif,
      voit = (r) => r.x * k + tx < w && r.y * k + ty < h && (r.x + r.w) * k + tx > 0 && (r.y + r.h) * k + ty > 0,
      boite = (r, coul, rayon) => {
        let x = r.x * k + tx,
          y = r.y * k + ty,
          lw = r.w * k,
          lh = r.h * k;
        ctx.fillStyle = coul;
        if (rayon > 1.2 && lw > 6 && lh > 6) (ctx.beginPath(), ctx.roundRect(x, y, lw, lh, Math.min(rayon, lw / 3, lh / 3)), ctx.fill());
        else ctx.fillRect(x, y, Math.max(lw, 0.6), Math.max(lh, 0.6));
      },
      lot = (L2) => {
        let parc = !L2.reste;
        boite(L2, parc ? c.parc : c.ilot, Math.min(7, 2.2 * k));
        let cw = (L2.w / L2.cols) * k,
          ch = (L2.h / L2.rangs) * k,
          x0 = L2.x * k + tx,
          y0 = L2.y * k + ty,
          p = L2.de.propres,
          cote = Math.min(cw, ch);
        if (cote < 3.4) {
          /* trop loin pour voir les bâtiments : la part à traiter, en bandes */
          if (parc) return;
          let y = y0,
            H2 = L2.h * k;
          for (let q of ORDRE_CALQUES) {
            let n = L2.parts[q];
            if (!n) continue;
            let e = Math.max(1.4, (H2 * n) / L2.n);
            ((ctx.fillStyle = c[q]), ctx.fillRect(x0, y, L2.w * k, Math.min(e, y0 + H2 - y)), (y += e));
          }
          return;
        }
        let m = Math.min(cote * 0.15, 7),
          r1 = Math.max(0, Math.floor(-y0 / ch)),
          r2 = Math.min(L2.rangs, Math.ceil((h - y0) / ch)),
          c1 = Math.max(0, Math.floor(-x0 / cw)),
          c2 = Math.min(L2.cols, Math.ceil((w - x0) / cw));
        for (let r = r1; r < r2; r++)
          for (let q = c1; q < c2; q++) {
            let i2 = r * L2.cols + q;
            if (i2 >= L2.n) break;
            let f = p[i2],
              bx = x0 + q * cw + m,
              by = y0 + r * ch + m,
              bw = cw - 2 * m,
              bh = ch - 2 * m;
            ctx.fillStyle = vif[f] ? c[vif[f]] : parc ? c["parc-bati"] : c.bati;
            if (cote > 13) (ctx.beginPath(), ctx.roundRect(bx, by, bw, bh, Math.min(5, bw / 6, bh / 4)), ctx.fill());
            else ctx.fillRect(bx, by, bw, bh);
            if (texte && bw > 60 && bh > 18) {
              let taille = Math.min(13, bh * 0.4);
              ctx.font = taille + "px " + c.police;
              ctx.fillStyle = vif[f] ? c.halo : c.texte;
              vif[f] === "supprimer" && (ctx.fillStyle = "#2b1600");
              ctx.fillText(couper(ctx, l[f].nom, bw - 12), bx + 6, by + bh / 2);
            }
          }
      },
      quartier = (n) => {
        if (!voit(n)) return;
        let parc = !n.reste;
        if (n.z) {
          boite(n, n.alerte ? c.alerte : parc ? c["parc-rue"] : c.rue, Math.min(10, 3.4 * k));
          if (Math.min(n.w, n.h) * k < 5 && !n.lot) return;
        }
        for (let i2 of n.items) i2.de ? voit(i2) && lot(i2) : quartier(i2);
      };
    ((ctx.fillStyle = c.campagne), ctx.fillRect(0, 0, w, h));
    boite({ x: 0, y: 0, w: T2.W, h: T2.H }, c.avenue, 14);
    quartier(M2.r);
    ctx.textBaseline = "middle";
    /* les rues de l'itinéraire */
    let ecran = (p) => [p.x * k + tx, p.y * k + ty];
    if (T2.legs && T2.trajet.length && !T2.fini) {
      let ligne2 = (l2, coul, e, tirets) => {
        (ctx.beginPath(), l2.forEach((p, i2) => (i2 ? ctx.lineTo(...ecran(p)) : ctx.moveTo(...ecran(p)))));
        ((ctx.strokeStyle = coul), (ctx.lineWidth = e), (ctx.lineJoin = ctx.lineCap = "round"), ctx.setLineDash(tirets || []), ctx.stroke(), ctx.setLineDash([]));
      };
      T2.legs.forEach((g) => ligne2(g, c["route-bord"], 9 * epais));
      T2.legs.forEach((g, i2) => ligne2(g, T2.guide && i2 !== T2.pos ? c["route-faite"] : c.route, 5.5 * epais));
      T2.guide && T2.legs[T2.pos] && (ligne2(T2.legs[T2.pos], c["route-bord"], 10 * epais), ligne2(T2.legs[T2.pos], c.route, 6.5 * epais));
      epais === 1 &&
        T2.trajet.forEach((a, i2) => {
          let g = T2.legs[i2];
          g && g.length && (!T2.guide || i2 === T2.pos) && ligne2([g[g.length - 1], lieuDe(a)], c.route, 3, [0.1, 6]);
        });
    }
    /* les arrêts hors du trajet : un point */
    if (epais === 1 && !T2.seuls) {
      let dedans = new Set(T2.trajet);
      for (let a of T2.arrets) {
        if (dedans.has(a) || T2.fait.has(a.cle)) continue;
        /* vu de loin, la couleur du quartier suffit */
        if (Math.min(a.noeud.w, a.noeud.h) * k < 26) continue;
        let [x, y] = ecran(lieuDe(a));
        if (x < -9 || y < -9 || x > w + 9 || y > h + 9) continue;
        (ctx.beginPath(), ctx.arc(x, y, 5, 0, 7), (ctx.fillStyle = c[a.calque]), ctx.fill(), (ctx.lineWidth = 2), (ctx.strokeStyle = c["route-bord"]), ctx.stroke());
      }
    }
    if (!texte) return;
    let halo = (t, x, y, coul) => ((ctx.lineWidth = 3.6), (ctx.lineJoin = "round"), (ctx.strokeStyle = c["route-bord"]), ctx.strokeText(t, x, y), (ctx.fillStyle = coul), ctx.fillText(t, x, y)),
      nommer = (n) => {
        let lw = n.w * k,
          lh = n.h * k,
          x = n.x * k + tx,
          y = n.y * k + ty,
          dit = !1;
        if (lw < 44 || lh < 13 || !voit(n)) return !1;
        if (n.z && n.b * k >= 12) {
          let taille = Math.min(n.z === 1 ? 17 : 14.5, n.b * k * 0.72),
            g = Math.max(x + 7, 7),
            droite2 = Math.min(x + lw - 6, w - 6);
          ctx.font = (n.z === 1 ? "700 " : "600 ") + taille + "px " + c.police;
          droite2 - g > 26 && ((ctx.fillStyle = c.texte), ctx.fillText(couper(ctx, n.nom, droite2 - g), g, y + (n.b * k) / 2 + 0.5));
          dit = !0;
        }
        for (let i2 of n.items) i2.de || (dit = nommer(i2) || dit);
        if (!dit && n.z && lw > 50 && lh > 15) {
          ctx.font = "600 12px " + c.police;
          let t = couper(ctx, n.nom, lw - 8);
          t.length > 2 && ((ctx.textAlign = "center"), halo(t, x + lw / 2, y + lh / 2, c.texte), (ctx.textAlign = "left"), (dit = !0));
        }
        return dit;
      };
    nommer(M2.r);
    if (T2.choisi) {
      let n = T2.choisi;
      ((ctx.strokeStyle = c.route), (ctx.lineWidth = 3), ctx.beginPath(), ctx.roundRect(n.x * k + tx, n.y * k + ty, n.w * k, n.h * k, Math.min(9, n.w * k * 0.2)), ctx.stroke());
    }
  }
  function couper(ctx, t, large) {
    if (ctx.measureText(t).width <= large) return t;
    let a = 0,
      b = t.length;
    while (a < b) {
      let m = (a + b + 1) >> 1;
      ctx.measureText(t.slice(0, m) + "…").width <= large ? (a = m) : (b = m - 1);
    }
    return a > 1 ? t.slice(0, a).trimEnd() + "…" : "";
  }
  /* où planter l'épingle : sur ses fichiers, ou au milieu du dossier quand il est tout entier concerné */
  function lieuDe(a) {
    let n = a.noeud,
      L2 = n.lot && !enBloc(a) ? n.lot : { x: n.x, y: n.y + n.b, w: n.w, h: n.h - n.b };
    return { x: L2.x + L2.w / 2, y: L2.y + L2.h / 2 };
  }
  function toutVoir() {
    let T2 = S2.T,
      { w, h } = T2.taille,
      m = 16,
      haut = T2.guide || T2.fini ? 92 : $("aide-carte") ? $("aide-carte").offsetHeight + 28 : m,
      k = Math.min((w - 2 * m) / T2.W, (h - haut - m - 34) / T2.H);
    return { k, tx: (w - T2.W * k) / 2, ty: haut + (h - haut - m - 34 - T2.H * k) / 2 };
  }
  function viser(n, part2 = 0.5) {
    let T2 = S2.T,
      { w, h } = T2.taille,
      tout = toutVoir(),
      k = Math.max(tout.k, Math.min(tout.k * 60, (w * part2) / n.w, ((h - 120) * part2) / n.h));
    let borner = (t, ville, avant2, apres2, cote) => (ville * k > cote - avant2 - apres2 ? Math.max(cote - apres2 - ville * k, Math.min(avant2, t)) : (cote + avant2 - apres2 - ville * k) / 2),
      haut = T2.guide ? 96 : 20;
    return { k, tx: borner(w / 2 - (n.x + n.w / 2) * k, T2.W, 20, 72, w), ty: borner((h + haut) / 2 - (n.y + n.h / 2) * k, T2.H, haut, 52, h) };
  }
  function dessinerCarte() {
    let T2 = S2 && S2.T,
      v = $("ville");
    if (!T2 || !v || !T2.vue) return;
    let toile = v.querySelector("canvas"),
      { w, h, dpr } = T2.taille,
      ctx = toile.getContext("2d");
    (ctx.setTransform(dpr, 0, 0, dpr, 0, 0), peindreCarte(ctx, T2, T2.vue, w, h));
    placerEpingles();
    let { k, tx, ty } = T2.vue,
      ici2 = T2.M.r;
    /* le plus petit dossier qui remplit la vue : l'adresse où l'on se trouve */
    for (let encore = !0; encore; ) {
      encore = !1;
      for (let e of ici2.enfants.values())
        if (e.x * k + tx <= w * 0.3 && e.y * k + ty <= h * 0.4 && (e.x + e.w) * k + tx >= w * 0.7 && (e.y + e.h) * k + ty >= h * 0.6) {
          ((ici2 = e), (encore = !0));
          break;
        }
    }
    let fil = v.querySelector(".fil-ville");
    let leg = v.querySelector(".legende-ville"),
      qui = T2.seuls ? ["seuls"] : ORDRE_CALQUES.filter((q) => T2.actifs.has(q) && T2.combien[q].n + (T2.combien[q].dossiers || 0));
    leg.dataset.pour !== qui.join() &&
      ((leg.dataset.pour = qui.join()), T2.seuls ? leg.replaceChildren(el("span", { classe: "c-supprimer" }, el("i"), "à mettre de côté"), el("span", { classe: "c-parc" }, el("i"), "reste en place")) : leg.replaceChildren(...qui.map((q) => el("span", { classe: "c-" + q }, el("i"), { proteger: "protéger", supprimer: "supprimer", archives: "Archives", decider: "décider", corriger: "corriger" }[q])), el("span", { classe: "c-parc" }, el("i"), "rien à faire")));
    fil.textContent = [S2.racine, ...(ici2.chemin ? ici2.chemin.split("/") : [])].join(" › ");
  }
  var redessiner = () => {
    let T2 = S2 && S2.T;
    T2 && !T2.demande && (T2.demande = requestAnimationFrame(() => ((T2.demande = 0), dessinerCarte())));
  };
  function placerEpingles() {
    let T2 = S2.T,
      v = $("ville"),
      zone = v.querySelector(".epingles"),
      { k, tx, ty } = T2.vue,
      { w, h } = T2.taille,
      l = T2.fini ? [] : T2.trajet;
    if (zone.dataset.pour !== T2.jeton) {
      zone.dataset.pour = T2.jeton;
      zone.replaceChildren(
        ...l.map((a, i2) =>
          el(
            "button",
            { type: "button", classe: "epingle c-" + a.calque, "aria-label": "Arrêt " + (i2 + 1) + " : " + a.nom + ". " + consigneArret(a), surclick: () => (T2.guide ? allerArret(i2) : montrerLieu(a.noeud)) },
            el("span", { texte: String(i2 + 1) }),
          ),
        ),
      );
    }
    let mis = [];
    [...zone.children]
      .map((b, i2) => [b, i2])
      .sort((a, b) => (b[1] === T2.pos) - (a[1] === T2.pos) || a[1] - b[1])
      .forEach(([b, i2]) => {
        let p = lieuDe(l[i2]),
          x = p.x * k + tx,
          y = p.y * k + ty,
          serre = mis.some(([a, c]) => Math.abs(a - x) < 24 && Math.abs(c - y) < 28);
        (mis.push([x, y]),
          (b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"),
          (b.hidden = x < -20 || y < -4 || x > w + 20 || y > h + 40),
          b.classList.toggle("serre", serre),
          b.classList.toggle("actuel", T2.guide && i2 === T2.pos),
          b.classList.toggle("premier", !T2.guide && !T2.fini && !i2),
          b.classList.toggle("fait", T2.fait.has(l[i2].cle) || T2.passe.has(l[i2].cle)));
      });
    let puce = v.querySelector(".puce-gps"),
      q = T2.puce;
    puce.hidden = !(T2.guide && q);
    let rc = v.querySelector(".recentrer");
    rc && (rc.hidden = !!T2.enVol || !perdu());
    q && (puce.style.transform = "translate(" + (q.x * k + tx).toFixed(1) + "px," + (q.y * k + ty).toFixed(1) + "px) rotate(" + (q.a || 0) + "deg)");
  }
  /* d'un point à l'autre comme sur un GPS : on recule un peu, on suit la rue, on se rapproche */
  function voler(v2, trace, apres) {
    let T2 = S2.T,
      v1 = T2.vue,
      { w, h } = T2.taille,
      fin2 = () => {
        ((T2.enVol = !1), (T2.vue = v2), trace && trace.length && (T2.puce = { ...trace[trace.length - 1], a: 0 }), dessinerCarte(), apres && apres());
      };
    cancelAnimationFrame(T2.vol);
    T2.enVol = !1;
    if (!v1 || sobre2() || document.hidden) return fin2();
    T2.enVol = !0;
    let c = (v) => [(w / 2 - v.tx) / v.k, (h / 2 - v.ty) / v.k, w / v.k],
      [x0, y0, w0] = c(v1),
      [x1, y1, w1] = c(v2),
      d = Math.hypot(x1 - x0, y1 - y0),
      q = 1.25,
      S3,
      en;
    if (d < 1e-6 * w0) ((S3 = Math.abs(Math.log(w1 / w0)) / q), (en = (t) => [x0, y0, w0 * Math.pow(w1 / w0, t)]));
    else {
      let b0 = (w1 * w1 - w0 * w0 + q ** 4 * d * d) / (2 * w0 * q * q * d),
        b1 = (w1 * w1 - w0 * w0 - q ** 4 * d * d) / (2 * w1 * q * q * d),
        r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0),
        r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
      S3 = (r1 - r0) / q;
      en = (t) => {
        let s = t * S3,
          u = (w0 / (q * q * d)) * (Math.cosh(r0) * Math.tanh(q * s + r0) - Math.sinh(r0));
        return [x0 + u * (x1 - x0), y0 + u * (y1 - y0), (w0 * Math.cosh(r0)) / Math.cosh(q * s + r0)];
      };
    }
    let duree = Math.max(420, Math.min(trace ? 2300 : 1500, S3 * 620)),
      cumul = [0];
    trace && trace.forEach((p, i2) => i2 && cumul.push(cumul[i2 - 1] + Math.hypot(p.x - trace[i2 - 1].x, p.y - trace[i2 - 1].y)));
    let long2 = cumul[cumul.length - 1],
      t0 = performance.now(),
      pas = (t) => {
        if (!S2 || S2.T !== T2 || !$("ville")) return;
        let u = Math.min(1, Math.max(0, (t - t0) / duree)),
          e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2,
          [x, y, l] = en(e),
          k = w / l;
        T2.vue = { k, tx: w / 2 - x * k, ty: h / 2 - y * k };
        if (trace && long2) {
          let m = e * long2,
            i2 = cumul.findIndex((c2) => c2 >= m);
          i2 = Math.max(1, i2);
          let a = trace[i2 - 1],
            b = trace[i2],
            r = (m - cumul[i2 - 1]) / (cumul[i2] - cumul[i2 - 1] || 1);
          T2.puce = { x: a.x + (b.x - a.x) * r, y: a.y + (b.y - a.y) * r, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90 };
        }
        u < 1 ? (dessinerCarte(), (T2.vol = requestAnimationFrame(pas))) : fin2();
      };
    T2.vol = requestAnimationFrame(pas);
  }
  function zoomer(f, x, y) {
    let T2 = S2.T,
      { w, h } = T2.taille,
      v = T2.vue,
      tout = toutVoir(),
      k = Math.max(tout.k * 0.7, Math.min(tout.k * 160, v.k * f));
    ((x = x === void 0 ? w / 2 : x), (y = y === void 0 ? h / 2 : y));
    return { k, tx: x - ((x - v.tx) / v.k) * k, ty: y - ((y - v.ty) / v.k) * k };
  }
  var retenir = (v) => {
    let T2 = S2.T,
      { w, h } = T2.taille,
      m = 90;
    ((v.tx = Math.min(w - m, Math.max(m - T2.W * v.k, v.tx))), (v.ty = Math.min(h - m, Math.max(m - T2.H * v.k, v.ty))));
    return v;
  };
  function sousLeDoigt(x, y) {
    let T2 = S2.T,
      { k, tx, ty } = T2.vue,
      X3 = (x - tx) / k,
      Y = (y - ty) / k,
      dans = (r) => X3 >= r.x && Y >= r.y && X3 <= r.x + r.w && Y <= r.y + r.h,
      n = T2.M.r,
      f = null;
    if (X3 < 0 || Y < 0 || X3 > T2.W || Y > T2.H) return null;
    for (let encore = !0; encore; ) {
      encore = !1;
      for (let i2 of n.items) {
        if (!dans(i2)) continue;
        if (i2.de) {
          if (Math.min(i2.w / i2.cols, i2.h / i2.rangs) * k < 5) break;
          let j = Math.floor(((Y - i2.y) / i2.h) * i2.rangs) * i2.cols + Math.floor(((X3 - i2.x) / i2.w) * i2.cols);
          f = j < i2.n ? n.propres[j] : null;
        } else if (Math.min(i2.w, i2.h) * k > 9) ((n = i2), (encore = !0));
        break;
      }
    }
    return { n, f };
  }
  function droiteCarte() {
    let d = $("droite"),
      T2 = etatCarte();
    document.querySelector(".cadre").classList.add("en-carte");
    let outil = (nom, ic, f, id) => el("button", { type: "button", id, classe: "outil-ville", "aria-label": nom, title: nom, surclick: f }, icone(ic)),
      toile = el("canvas", { "aria-hidden": "true" }),
      v = el(
        "div",
        {
          classe: "ville",
          id: "ville",
          tabindex: "0",
          role: "group",
          "aria-label": "Carte du dossier. Flèches : se déplacer. Plus et moins : zoomer. Zéro : tout voir. La liste des arrêts, à côté, donne les mêmes informations.",
        },
        toile,
        el("div", { classe: "epingles" }),
        el("div", { classe: "puce-gps", hidden: !0, "aria-hidden": "true" }, icone("fleche")),
        el("div", { classe: "bandeau-gps", id: "bandeau-gps" }),
        el("div", { classe: "bas-ville", "aria-hidden": "true" }, el("div", { classe: "fil-ville" }), el("div", { classe: "legende-ville" })),
        el(
          "div",
          { classe: "outils-ville" },
          outil("Zoomer", "plus", () => voler(zoomer(1.9)), "zoom-plus"),
          outil("Dézoomer", "moins", () => voler(retenir(zoomer(1 / 1.9))), "zoom-moins"),
          outil("Voir toute la carte", "cadrer", () => voler(toutVoir()), "zoom-tout"),
        ),
        el("button", { type: "button", classe: "recentrer", id: "recentrer", hidden: !0, surclick: recentrer }, icone("fleche"), "Recentrer"),
        aideCarte(),
        el("div", { classe: "bulle-ville", hidden: !0, "aria-hidden": "true" }),
        el("div", { classe: "lieu-ville", id: "lieu-ville", hidden: !0 }),
      );
    (d.replaceChildren(v), (d.scrollTop = 0), (encre = {}), (T2.jeton = {}.toString() + Math.random()));
    let bulle = v.querySelector(".bulle-ville"),
      echelle = () => (v.getBoundingClientRect().width || 1) / (v.offsetWidth || 1),
      ou = (e) => {
        let r = v.getBoundingClientRect(),
          z = echelle();
        return [(e.clientX - r.left) / z, (e.clientY - r.top) / z];
      },
      doigts = new Map(),
      depart = null,
      mesurer = () => {
        if (!v.isConnected) return (oeil.disconnect(), theme.disconnect());
        let w = v.clientWidth,
          h = v.clientHeight,
          dpr = Math.min(2.5, (window.devicePixelRatio || 1) * echelle());
        if (!w || !h) return;
        ((T2.taille = { w, h, dpr }), (toile.width = Math.round(w * dpr)), (toile.height = Math.round(h * dpr)));
        let rapport = Math.max(0.55, Math.min(1.9, (h - 60) / w));
        if (!T2.W || Math.abs(T2.H / T2.W / rapport - 1) > 0.12) {
          ((T2.W = 1200), (T2.H = 1200 * rapport), disposerCarte(T2.M.r, 0, 0, T2.W, T2.H), compterCarte(), (T2.legs = null), (T2.vue = null));
        }
        T2.legs || tracerRoutes();
        T2.vue || (T2.vue = T2.guide ? viser(T2.trajet[T2.pos].noeud) : toutVoir());
        dessinerCarte();
      },
      oeil = new ResizeObserver(mesurer),
      theme = new MutationObserver(() => ((encre = {}), redessiner()));
    (oeil.observe(v), theme.observe(document.documentElement, { attributes: !0 }), mesurer());
    v.addEventListener(
      "wheel",
      (e) => {
        (e.preventDefault(), cancelAnimationFrame(T2.vol), (T2.enVol = !1), aideVue());
        ((T2.vue = retenir(zoomer(Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : e.deltaMode ? 0.06 : 0.0022)), ...ou(e)))), redessiner());
      },
      { passive: !1 },
    );
    v.addEventListener("pointerdown", (e) => {
      if (e.target !== toile) return;
      (cancelAnimationFrame(T2.vol), (T2.enVol = !1), aideVue(), doigts.set(e.pointerId, ou(e)), v.setPointerCapture(e.pointerId), (bulle.hidden = !0));
      depart = { p: ou(e), bouge: doigts.size > 1 };
    });
    v.addEventListener("pointermove", (e) => {
      let p = ou(e);
      if (doigts.has(e.pointerId)) {
        let a = doigts.get(e.pointerId),
          autre = [...doigts].find(([i2]) => i2 !== e.pointerId);
        doigts.set(e.pointerId, p);
        if (depart && !depart.bouge && Math.hypot(p[0] - depart.p[0], p[1] - depart.p[1]) < 5) return;
        depart && (depart.bouge = !0);
        if (autre) {
          let b = autre[1],
            f = Math.hypot(p[0] - b[0], p[1] - b[1]) / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1);
          T2.vue = zoomer(f, (p[0] + b[0]) / 2, (p[1] + b[1]) / 2);
        } else T2.vue = { ...T2.vue, tx: T2.vue.tx + p[0] - a[0], ty: T2.vue.ty + p[1] - a[1] };
        (retenir(T2.vue), v.classList.add("tire"), redessiner());
        return;
      }
      if (e.target !== toile || e.pointerType === "touch") return void (bulle.hidden = !0);
      let s = sousLeDoigt(...p);
      if (!s) return void (bulle.hidden = !0);
      let f = s.f === null ? null : S2.l[s.f],
        q = f && T2.vif[s.f];
      bulle.replaceChildren(
        el("b", { texte: f ? f.nom : s.n.parent ? s.n.nom : S2.racine }),
        el("span", {
          texte: f
            ? (q ? TACHES[T2.M.quoi[s.f]][1] : "rien à faire") + ", " + volume(f.o)
            : pluriel(s.n.n, "fichier", "fichiers") + (s.n.reste ? ", " + nb3(s.n.reste) + " à traiter" : ", rien à faire"),
        }),
      );
      bulle.className = "bulle-ville" + (q ? " c-" + q : "");
      ((bulle.hidden = !1), (bulle.style.transform = "translate(" + Math.min(p[0] + 14, T2.taille.w - bulle.offsetWidth - 8) + "px," + Math.min(p[1] + 16, T2.taille.h - bulle.offsetHeight - 8) + "px)"));
    });
    let lacher = (e) => {
      if (!doigts.delete(e.pointerId)) return;
      v.classList.remove("tire");
      if (depart && !depart.bouge && e.type === "pointerup") {
        let s = sousLeDoigt(...ou(e));
        s && s.n.parent ? montrerLieu(s.n, s.f) : s && s.f !== null ? montrerLieu(s.n, s.f) : fermerLieu();
      }
      doigts.size || (depart = null);
    };
    (v.addEventListener("pointerup", lacher), v.addEventListener("pointercancel", lacher), v.addEventListener("pointerleave", () => (bulle.hidden = !0)));
    toile.addEventListener("dblclick", (e) => {
      let s = sousLeDoigt(...ou(e));
      s && voler(viser(s.n, 0.86));
    });
    v.addEventListener("keydown", (e) => {
      if (e.target !== v && e.key !== "Escape") return;
      let pas = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
      if (pas) T2.vue = retenir({ ...T2.vue, tx: T2.vue.tx + pas[0], ty: T2.vue.ty + pas[1] });
      else if (e.key === "+" || e.key === "=") return (e.preventDefault(), voler(zoomer(1.6)));
      else if (e.key === "-") return (e.preventDefault(), voler(retenir(zoomer(1 / 1.6))));
      else if (e.key === "0") return (e.preventDefault(), voler(toutVoir()));
      else if (e.key === "Escape") return fermerLieu();
      else return;
      (e.preventDefault(), dessinerCarte());
    });
    bandeauGps();
  }
  function recentrer() {
    let T2 = S2.T;
    (voler(viser(T2.trajet[T2.pos].noeud)), $("ville").focus({ preventScroll: !0 }));
  }
  /* en guidage, dès que l'arrêt en cours sort du milieu de l'écran, un bouton y ramène */
  function perdu() {
    let T2 = S2.T;
    if (!T2.guide || !T2.trajet[T2.pos]) return !1;
    let p = lieuDe(T2.trajet[T2.pos]),
      { k, tx, ty } = T2.vue,
      { w, h } = T2.taille,
      x = p.x * k + tx,
      y = p.y * k + ty,
      n = T2.trajet[T2.pos].noeud;
    return x < w * 0.08 || x > w * 0.92 || y < 80 || y > h * 0.94 || k < viser(n).k * 0.45;
  }
  /* une seule ligne d'aide, la première fois ; elle part au premier geste */
  function aideCarte() {
    if (memoire.lire("carte-vue", !1)) return null;
    return el("p", { classe: "aide-carte", id: "aide-carte" }, el("strong", { texte: "Un clic" }), " sur un dossier : ce qu’il contient. ", el("strong", { texte: "La molette" }), " : zoomer. ", el("strong", { texte: "Démarrer" }), " : se laisser guider.");
  }
  function aideVue() {
    let a = $("aide-carte");
    a && (a.remove(), memoire.ecrire("carte-vue", !0));
  }
  function tracerRoutes() {
    let T2 = S2.T;
    T2.legs = T2.trajet.map((a, i2) => cheminCarte(T2.M, i2 ? cibleDe(T2.trajet[i2 - 1]) : null, cibleDe(a)));
  }
  /* ---- la fiche d'un lieu : on touche un quartier, il se présente */
  function fermerLieu() {
    let b = $("lieu-ville");
    b && !b.hidden && ((b.hidden = !0), (S2.T.choisi = null), redessiner());
  }
  function montrerLieu(n, i2 = null) {
    let T2 = S2.T,
      b = $("lieu-ville"),
      f = i2 === null ? null : S2.l[i2],
      a = T2.arrets.find((x3) => x3.noeud === n) || T2.arrets.find((x3) => f && x3.fichiers.includes(i2)),
      t = new Map(),
      v = (m) => {
        for (let j of m.propres) T2.vif[j] && t.set(T2.M.quoi[j], (t.get(T2.M.quoi[j]) || 0) + 1);
        for (let e of m.enfants.values()) v(e);
      };
    v(n);
    T2.choisi = n;
    b.replaceChildren(
      el("button", { type: "button", classe: "fermer-lieu", "aria-label": "Fermer", surclick: () => (fermerLieu(), $("ville").focus({ preventScroll: !0 })) }, icone("croix")),
      el("h3", { texte: n.parent ? n.nom : S2.racine }),
      el("p", { classe: "note", texte: [n.parent && n.parent.chemin ? n.parent.chemin.split("/").join(" › ") : "", pluriel(n.n, "fichier", "fichiers") + ", " + volume(n.o)].filter(Boolean).join(". ") }),
      ...(n.garde ? [el("p", { classe: "alerte-lieu", texte: n.garde.note })] : []),
      t.size
        ? el(
            "ul",
            { classe: "taches-lieu" },
            Object.keys(TACHES)
              .filter((k) => t.has(k))
              .map((k) => el("li", { classe: "c-" + TACHES[k][0] }, el("i", { "aria-hidden": "true" }), pluriel(t.get(k), TACHES[k][1], TACHES[k][2]))),
          )
        : n.garde && n.alerte
          ? ""
          : el("p", { classe: "propre-lieu", texte: "Rien à faire ici." }),
      ...(f ? [el("ul", { classe: "fichiers" }, unFichier(f, !0))] : []),
      el(
        "div",
        { classe: "actions" },
        a && !T2.fait.has(a.cle) && !(T2.guide && T2.trajet[T2.pos] === a) ? bouton("bouton principal", "Aller à cet arrêt", () => allerIci(a), "fleche") : "",
        bouton("bouton", "Zoomer ici", () => voler(viser(n, 0.86)), "loupe"),
        bouton("bouton", "Copier l’adresse", () => copierAdresse(n), "copier"),
      ),
    );
    ((b.hidden = !1), redessiner());
  }
  function allerIci(a) {
    let T2 = S2.T,
      k = T2.trajet.indexOf(a);
    if (k < 0) {
      k = T2.guide ? T2.pos : 0;
      (T2.trajet.splice(k, 0, a), (T2.legs = null), tracerRoutes(), (T2.jeton = "j" + Math.random()));
    }
    (fermerLieu(), T2.guide || demarrerTrajet(k), T2.guide && allerArret(k));
  }
  /* ---- l'adresse complète : le navigateur ne la connaît pas, la personne la donne une fois */
  function cleAdresse() {
    return "adresse." + jetonDe(S2.racine);
  }
  function adresseDe(n) {
    let debut = memoire.lire(cleAdresse(), "") || (/[\\/]/.test(S2.racine) ? S2.racine : ""),
      sep = debut.includes("/") && !debut.includes("\\") ? "/" : "\\",
      reste = n.chemin ? n.chemin.split("/") : [];
    if (!debut) return { texte: [S2.racine, ...reste].join(sep), complete: !1 };
    let net = debut.replace(/[\\/]+$/, ""),
      fin2 = net.split(/[\\/]/).pop(),
      base2 = plierMot(fin2) === plierMot(S2.racine.split(/[\\/]/).pop()) ? net : net + sep + S2.racine;
    return { texte: [base2, ...reste].join(sep), complete: !0 };
  }
  function copierAdresse(n) {
    let a = adresseDe(n);
    if (a.complete || S2.T.sansAdresse) return copier(a.texte, a.complete ? "Adresse copiée. À coller dans la barre d’adresse de l’Explorateur." : "Chemin copié.");
    let d = $("dire-adresse");
    if (!d) return copier(a.texte, "Chemin copié.");
    ((d.hidden = !1), d.scrollIntoView({ block: "nearest" }), $("debut-adresse").focus());
    S2.T.pourAdresse = n;
  }
  function blocAdresse() {
    let champ = el("input", { id: "debut-adresse", type: "text", classe: "saisie", placeholder: "L:\\Services\\" + S2.racine, autocomplete: "off", spellcheck: "false", value: memoire.lire(cleAdresse(), "") }),
      garder = () => {
        let v = champ.value.trim().replace(/^["']|["']$/g, "");
        (memoire.ecrire(cleAdresse(), v), ($("dire-adresse").hidden = !0));
        S2.T.pourAdresse && copierAdresse(S2.T.pourAdresse);
      };
    champ.addEventListener("keydown", (e) => e.key === "Enter" && garder());
    return el(
      "div",
      { classe: "dire-adresse", id: "dire-adresse", hidden: !0 },
      el("label", { for: "debut-adresse", texte: "L’adresse de « " + S2.racine + " », à donner une seule fois" }),
      el("p", { classe: "note", texte: "Dans l’Explorateur, ouvrir ce dossier, cliquer dans la barre d’adresse, copier, puis coller ici. Ensuite, chaque arrêt s’ouvre d’un coller." }),
      champ,
      el(
        "div",
        { classe: "actions" },
        bouton("bouton principal", "Garder cette adresse", garder),
        bouton("lien", "Copier seulement le chemin", () => ((S2.T.sansAdresse = !0), ($("dire-adresse").hidden = !0), copierAdresse(S2.T.pourAdresse || S2.T.M.r))),
      ),
    );
  }
  /* ---- le guidage */
  function demarrerTrajet(k = 0) {
    let T2 = S2.T;
    ((T2.guide = !0), (T2.fini = !1), (T2.t0 = Date.now()), aideVue());
    allerArret(k, !0);
  }
  function allerArret(k, depart2) {
    let T2 = S2.T,
      avant = depart2 ? null : T2.trajet[T2.pos],
      a = T2.trajet[k];
    ((T2.pos = k), T2.legs || tracerRoutes());
    let trace = k && T2.trajet[k - 1] === avant ? T2.legs[k] : cheminCarte(T2.M, avant ? cibleDe(avant) : null, cibleDe(a));
    ((T2.legs[k] = trace), (T2.choisi = null), fermerLieu(), (T2.t0 = Date.now()));
    (gauche(), bandeauGps(), voler(viser(a.noeud), trace.length > 1 ? trace : null));
    trace.length && !T2.puce && (T2.puce = { ...trace[trace.length - 1], a: 0 });
    let h2 = document.querySelector("#gauche h2");
    h2 && h2.focus({ preventScroll: !0 });
  }
  function suivant(fait) {
    let T2 = S2.T,
      a = T2.trajet[T2.pos],
      ms = Date.now() - T2.t0;
    if (fait) (T2.fait.add(a.cle), ms < 27e5 && T2.temps.push(ms), memoire.ecrire("trajet", { faits: [...T2.fait].slice(-3e3) }));
    else (T2.passe.add(a.cle), T2.saute.add(a.cle));
    compterCarte();
    let ouvert = (x3) => !T2.fait.has(x3.cle) && !T2.passe.has(x3.cle),
      k = T2.trajet.findIndex((x3, i2) => i2 > T2.pos && ouvert(x3));
    k < 0 && (k = T2.trajet.findIndex(ouvert));
    if (k < 0) return arriver();
    allerArret(k);
  }
  function arriver() {
    let T2 = S2.T,
      f = T2.trajet.filter((a) => T2.fait.has(a.cle));
    T2.bilan = { arrets: f.length, n: f.reduce((s, a) => s + a.fichiers.length, 0), gain: f.reduce((s, a) => s + a.gain, 0), passes: T2.passe.size };
    ((T2.guide = !1), (T2.fini = !0), (T2.puce = null), (T2.jeton = "fin" + Math.random()));
    (gauche(), bandeauGps(), voler(toutVoir()));
    let h2 = document.querySelector("#gauche h2");
    h2 && h2.focus({ preventScroll: !0 });
  }
  function resteTrajet() {
    let T2 = S2.T,
      l = T2.trajet.filter((a) => !T2.fait.has(a.cle) && !T2.passe.has(a.cle)),
      t = [...T2.temps].sort((a, b) => a - b),
      rythme = t.length > 2 ? t[t.length >> 1] * l.length : 0;
    return { l, gardes: l.filter((a) => a.garde).length, n: l.reduce((s, a) => s + a.fichiers.length, 0), gain: l.reduce((s, a) => s + a.gain, 0), minutes: rythme ? Math.max(1, Math.round(rythme / 6e4)) : 0 };
  }
  function bandeauGps() {
    let T2 = S2.T,
      b = $("bandeau-gps");
    if (!b) return;
    b.className = "bandeau-gps";
    if (T2.fini) return b.replaceChildren(icone("drapeau"), el("div", {}, el("b", { texte: "Arrivée" }), el("span", { texte: "Les quartiers verts n’ont plus rien à traiter." })));
    if (!T2.guide) return b.replaceChildren();
    let a = T2.trajet[T2.pos],
      r = resteTrajet();
    b.classList.add("c-" + a.calque);
    b.replaceChildren(
      icone(CALQUES[a.calque].ic),
      el(
        "div",
        {},
        el("b", { texte: consigneArret(a) }),
        el("span", {
          texte: [a.nom, r.l.length > 1 ? "encore " + pluriel(r.l.length - 1, "arrêt", "arrêts") + " après" : "dernier arrêt", r.minutes ? "environ " + pluriel(r.minutes, "minute", "minutes") + " à ce rythme" : ""]
            .filter(Boolean)
            .join(" · "),
        }),
      ),
    );
  }
  /* ---- le panneau de gauche */
  function gaucheCarte() {
    let g = $("gauche"),
      T2 = etatCarte();
    if (!g) return;
    (g.replaceChildren(...(T2.guide ? panneauArret() : T2.fini ? panneauArrivee() : panneauTrajet()).flat().filter(Boolean)), (g.scrollTop = 0));
  }
  var retourConstat = () => bouton("lien retour-carte", "Revenir au constat", () => fermerCarte()),
    ligneArret = (a, i2, action) =>
      el(
        "li",
        {},
        el(
          "button",
          { type: "button", classe: "arret c-" + a.calque, surclick: action },
          el("span", { classe: "numero", texte: String(i2 + 1) }),
          el("span", {}, el("strong", { texte: a.nom }), el("small", { texte: detailArret(a) }), a.lieu ? el("small", { classe: "ou", texte: a.lieu }) : null),
        ),
      );
  var ampleur = (m) =>
    [m.gardes ? pluriel(m.gardes, "dossier à protéger", "dossiers à protéger") : "", m.n ? pluriel(m.n, "fichier à traiter", "fichiers à traiter") : "", m.gain ? volume(m.gain) + " à gagner" : ""].filter(Boolean).join(", ");
  /* un volet garde son état quand le panneau se redessine */
  var volet = (cle, titre2, ...dedans) => {
    let T2 = S2.T,
      d = el("details", { classe: "volet", open: !!(T2.volets || {})[cle] }, el("summary", { texte: titre2 }), ...dedans.filter(Boolean));
    d.addEventListener("toggle", () => ((T2.volets = T2.volets || {}), (T2.volets[cle] = d.open)));
    return d;
  };
  function panneauTrajet() {
    let T2 = S2.T,
      m = T2.reste,
      faits = T2.arrets.length - m.arrets,
      rafraichir = (id) => {
        ((T2.jeton = "t" + Math.random()), tracerRoutes(), gauche(), redessiner());
        let b = id && $(id);
        b && b.focus({ preventScroll: !0 });
      };
    return [
      retourConstat(),
      el(
        "header",
        { classe: "tete-carte" },
        el("h2", { tabindex: "-1", texte: "La carte du nettoyage" }),
        el("p", {
          texte: m.arrets
            ? pluriel(m.arrets, "arrêt", "arrêts") + " en tout : " + ampleur(m) + "."
            : "Plus rien à traiter avec ces réglages.",
        }),
        faits
          ? el(
              "p",
              { classe: "note" },
              pluriel(faits, "arrêt déjà fait", "arrêts déjà faits") + ". ",
              bouton("lien", "Tout remettre", () => (T2.arrets.forEach((a) => T2.fait.delete(a.cle)), memoire.ecrire("trajet", { faits: [...T2.fait] }), tracerTrajet(), rafraichir())),
            )
          : null,
      ),
      champCarte(),
      T2.trajet.length
        ? el(
            "div",
            { classe: "partir" },
            bouton("bouton principal grand", "Démarrer", () => demarrerTrajet(), "fleche", { id: "demarrer" }),
            el("span", { classe: "note", texte: pluriel(T2.trajet.length, "arrêt", "arrêts") + " : " + ampleur(resteTrajet()) + "." }),
          )
        : null,
      volet(
        "regler",
        "Régler le trajet",
        segments("Par où commencer ?", ITINERAIRES, T2.mode, (k) => ((T2.mode = k), tracerTrajet(), rafraichir("mode-" + k)), "mode"),
      el("p", {
        classe: "note sous-choix",
        texte: {
          urgent: "Les données de personnes d’abord, puis les plus gros nettoyages.",
          place: "Les dossiers qui libèrent le plus de place.",
          quartier: "Finir un grand dossier avant de passer au suivant.",
        }[T2.mode],
      }),
      segments(
        "Combien d’arrêts, cette fois ?",
        [5, 10, 20].map((n) => [n, String(n)]),
        T2.long,
        (n) => ((T2.long = n), tracerTrajet(), rafraichir("long-" + n)),
        "long",
      ),
      el("p", { classe: "titre-calques", texte: "Que montrer sur la carte ?" }),
      el(
        "ul",
        { classe: "calques" },
        ORDRE_CALQUES.map((k) => {
          let c = T2.combien[k],
            n = c.n + (c.dossiers || 0),
            case2 = el("input", { type: "checkbox", id: "calque-" + k, checked: T2.actifs.has(k), disabled: !n });
          case2.addEventListener("change", () => (T2.actifs[case2.checked ? "add" : "delete"](k), refaireArrets(), rafraichir("calque-" + k)));
          return el(
            "li",
            { classe: "c-" + k + (n ? "" : " vide") },
            case2,
            el("label", { for: "calque-" + k }, el("i", { "aria-hidden": "true" }), el("span", {}, CALQUES[k].nom, el("small", { texte: CALQUES[k].sens })), el("b", { texte: nb3(n) })),
          );
        }),
      ),
      ),
      T2.trajet.length
        ? volet(
            "liste",
            "Voir les " + pluriel(T2.trajet.length, "arrêt", "arrêts"),
            el(
              "ol",
              { classe: "arrets" },
              T2.trajet.map((a, i2) => ligneArret(a, i2, () => (montrerLieu(a.noeud), voler(viser(a.noeud))))),
            ),
            bouton("bouton", "Feuille de route (Word)", feuilleDeRoute, "baisser", { id: "feuille" }),
          )
        : null,
      el("p", { classe: "note cle-carte", texte: "Un quartier : un dossier. Un bâtiment : un fichier. Vert : rien à faire." }),
    ];
  }
  function panneauArret() {
    let T2 = S2.T,
      a = T2.trajet[T2.pos],
      l = T2.trajet,
      suite = l.map((x3, i2) => [x3, i2]).filter(([x3, i2]) => i2 !== T2.pos && !T2.fait.has(x3.cle) && !T2.passe.has(x3.cle)),
      faits = l.filter((x3) => T2.fait.has(x3.cle)).length,
      total = a.taches.reduce((s, t) => s + t.fichiers.length, 0);
    return [
      el(
        "div",
        { classe: "haut-guide" },
        el("span", { texte: "Arrêt " + (T2.pos + 1) + " sur " + l.length }),
        bouton("lien", "Quitter le guidage", () => {
          ((T2.puce = null), tracerTrajet(), (T2.jeton = "q" + Math.random()), tracerRoutes(), gauche(), bandeauGps(), voler(toutVoir()));
          $("demarrer") && $("demarrer").focus();
        }),
      ),
      el("div", { classe: "avance", role: "img", "aria-label": pluriel(faits, "arrêt fait", "arrêts faits") + " sur " + l.length }, l.map((x3, i2) => el("i", { classe: T2.fait.has(x3.cle) ? "fait" : T2.passe.has(x3.cle) ? "passe" : i2 === T2.pos ? "ici" : "" }))),
      el(
        "header",
        { classe: "tete-carte tete-arret c-" + a.calque },
        el("h2", { tabindex: "-1", texte: consigneArret(a) }),
        el("p", { classe: "ou-arret" }, icone("dossier"), el("span", {}, el("strong", { texte: a.nom }), a.lieu ? el("small", { texte: a.lieu }) : null)),
        a.epars ? el("p", { classe: "note", texte: "Répartis dans " + pluriel(a.epars, "sous-dossier", "sous-dossiers") + (a.calque === "archives" ? " : un seul bordereau suffit." : " : autant tout faire d’un coup.") }) : null,
        a.garde ? el("p", { classe: "alerte-lieu", texte: a.garde.note + " " + TACHES.dossiers[3] }) : null,
        el("div", { classe: "actions" }, bouton("bouton", "Copier l’adresse du dossier", () => copierAdresse(a.noeud), "copier", { id: "adresse-arret" })),
        el("p", { classe: "note", texte: "À coller dans la barre d’adresse de l’Explorateur : le dossier s’ouvre." }),
      ),
      blocAdresse(),
      el("p", { classe: "utilite" }, icone("etoile"), el("span", {}, el("b", { texte: "À quoi ça sert : " }), UTILITE[a.taches.length ? a.taches[0].cle : "dossiers"])),
      a.taches.map((t) => {
        let [c, un, des, geste] = TACHES[t.cle],
          corps = el("ul", { classe: "fichiers" }),
          remplir = (n) => {
            corps.replaceChildren(
              ...t.fichiers.slice(0, n).map((f) => unFichier(f, !0)),
              ...(t.fichiers.length > n ? [el("li", {}, bouton("bouton", "Afficher la suite (" + nb3(t.fichiers.length - n) + ")", () => remplir(n + 200)))] : []),
            );
          },
          d = el(
            "details",
            { classe: "groupe-constat tache c-" + c, open: total <= 8 || a.taches.length === 1 },
            el("summary", {}, el("strong", { texte: pluriel(t.fichiers.length, un, des) }), el("span", { texte: volume(poids(t.fichiers)) }), el("small", { texte: a.entier ? "Ouvrir le dossier, vérifier d’un coup d’œil qu’il n’y a rien d’autre, puis le supprimer. L’original de chaque copie reste ailleurs." : geste })),
            corps,
            t.cle === "echus" && !S2.releve ? bouton("bouton", "Préparer le bordereau", () => X2.nettoyer(S2)) : "",
            t.cle === "erreurs" ? bouton("bouton", "Voir les cases à corriger", () => fermerCarte("erreurs")) : "",
          );
        /* une seule chose à faire : le titre la dit déjà, inutile de la répéter */
        if (a.taches.length === 1) {
          remplir(8);
          return el("div", { classe: "seule-tache" }, el("p", { texte: d.querySelector("summary small").textContent }), corps, ...[...d.children].slice(2));
        }
        return (d.open && remplir(8), d.addEventListener("toggle", () => d.open && !corps.firstChild && remplir(8)), d);
      }),
      el(
        "div",
        { classe: "gestes-guide" },
        bouton("bouton principal", suite.length ? "C’est fait, arrêt suivant" : "C’est fait", () => suivant(!0), "coche", { id: "arret-fait" }),
        bouton("bouton", "Passer", () => suivant(!1), "", { id: "arret-passe" }),
      ),
      a.gain ? el("p", { classe: "note", texte: "Avant de supprimer beaucoup de fichiers, prévenir l’informatique : une sauvegarde rattrape une erreur." }) : null,
      suite.length ? el("h3", { classe: "n1", texte: "Ensuite" }) : null,
      suite.length
        ? el(
            "ol",
            { classe: "arrets" },
            suite.slice(0, 5).map(([x3, i2]) => ligneArret(x3, i2, () => allerArret(i2))),
          )
        : null,
      suite.length > 5 ? el("p", { classe: "note", texte: "Et " + pluriel(suite.length - 5, "autre arrêt", "autres arrêts") + "." }) : null,
    ];
  }
  /* tous les arrêts cochés dans ce dossier, pas seulement ceux du dernier trajet */
  function gainsCarte() {
    let T2 = S2.T,
      n = {};
    for (let a of T2.arrets) {
      if (!T2.fait.has(a.cle)) continue;
      a.garde && (n.dossiers = (n.dossiers || 0) + 1);
      for (let t of a.taches) t.cle !== "dossiers" && (n[t.cle] = (n[t.cle] || 0) + t.fichiers.length);
    }
    return GAINS.map(([cles, un, des]) => [cles.reduce((s, k) => s + (n[k] || 0), 0), un, des])
      .filter((x3) => x3[0])
      .map(([k, un, des]) => [k, k > 1 ? des : un])
      .slice(0, 5);
  }
  function panneauArrivee() {
    let gains = gainsCarte(),
      contraires = (S2.C.liste.find((c) => c.cle === "contraires") || { n: 0 }).n;
    let T2 = S2.T,
      b = T2.bilan,
      reste = T2.reste.arrets;
    return [
      retourConstat(),
      el(
        "header",
        { classe: "tete-carte arrivee" },
        el("h2", { tabindex: "-1", texte: "Arrivée" }),
        el("p", { texte: pluriel(b.arrets, "arrêt fait", "arrêts faits") + ", " + pluriel(b.n, "fichier traité", "fichiers traités") + (b.gain ? ", " + volume(b.gain) + " à gagner" : "") + (b.passes ? ". " + pluriel(b.passes, "arrêt passé", "arrêts passés") : "") + "." }),
      ),
      gains.length ? el("h3", { classe: "n1", texte: "Ce que le dossier a gagné" }) : null,
      gains.length ? el("ul", { classe: "bilan-trajet gains" }, gains.map(([n, dit]) => el("li", {}, el("b", { texte: nb3(n) }), " " + dit))) : null,
      contraires ? el("p", { classe: "reste-gain" }, "Reste à accorder : ", bouton("lien", pluriel(contraires, "liste qui se contredit", "listes qui se contredisent"), () => fermerCarte("contraires"), null, { id: "vers-contraires" }), ".") : null,
      reste
        ? el(
            "div",
            { classe: "partir" },
            bouton("bouton principal grand", "Le trajet suivant", () => {
              (T2.saute.clear(), tracerTrajet(), (T2.jeton = "s" + Math.random()), tracerRoutes(), gauche(), bandeauGps(), redessiner(), $("demarrer") && $("demarrer").focus());
            }, "fleche", { id: "trajet-suivant" }),
            el("span", { classe: "note", texte: "Il reste " + pluriel(reste, "arrêt", "arrêts") + "." }),
          )
        : el("p", { texte: "Tout est traité avec ces réglages." }),
      S2.P ? el("div", { classe: "partir" }, bouton("bouton", "Étape suivante : ranger", () => fermerCarte("plan"), "dossier", { id: "vers-ranger" })) : null,
      el("h3", { classe: "n1", texte: "Vérifier" }),
      el("p", { texte: S2.releve ? "L’outil ne supprime rien et ne voit pas ce qui a été fait. Un nouveau relevé de l’informatique mettra la carte à jour." : "L’outil ne supprime rien et ne voit pas ce qui a été fait. Relire le dossier met la carte à jour." }),
      S2.releve ? null : el("div", { classe: "actions" }, choix("relire", "Relire le dossier", (l) => X2.relire(l), { dossier: !0 })),
    ];
  }
  /* chercher un lieu : un dossier ou un fichier, la carte y va */
  function champCarte() {
    let T2 = S2.T,
      liste2 = el("ul", { classe: "trouves-carte", id: "trouves-carte" }),
      champ = el("input", { type: "search", id: "chercher-carte", autocomplete: "off", spellcheck: "false", placeholder: "Un nom de dossier ou de fichier" }),
      chercher2 = () => {
        let q = plierMot(champ.value).split(" ").filter(Boolean);
        if (!q.length || q.join("").length < 2) return liste2.replaceChildren();
        let bon2 = (t) => q.every((m) => t.includes(m)),
          vus = new Set(),
          l = [];
        for (let n of T2.M.par.values()) n.parent && !vus.has(n) && (vus.add(n), bon2(plierMot(n.nom)) && l.push({ n, i: null, nom: n.nom, dit: pluriel(n.n, "fichier", "fichiers") + (n.reste ? ", " + nb3(n.reste) + " à traiter" : "") }));
        l.sort((a, b) => b.n.reste - a.n.reste || b.n.n - a.n.n);
        l.splice(5);
        for (let i2 = 0; i2 < S2.l.length && l.length < 9; i2++) {
          let f = S2.l[i2];
          f.genre !== "logiciel" && bon2(plierMot(f.nom)) && l.push({ n: T2.M.par.get(f.dossiers.join("/")), i: i2, nom: f.nom, dit: f.dossiers.join(" › ") || "À l’entrée du partage" });
        }
        liste2.replaceChildren(
          ...(l.length
            ? l.map((x3) =>
                el(
                  "li",
                  {},
                  el(
                    "button",
                    { type: "button", surclick: () => (montrerLieu(x3.n, x3.i), voler(viser(x3.n, 0.7)), window.innerWidth < 900 && $("ville").scrollIntoView()) },
                    icone(x3.i === null ? "dossier" : "page"),
                    el("span", {}, el("strong", { texte: x3.nom }), el("small", { texte: x3.dit })),
                  ),
                ),
              )
            : [el("li", { classe: "note", texte: "Rien de ce nom." })]),
        );
      };
    champ.addEventListener("input", chercher2);
    return el("div", { classe: "chercher-carte" }, el("label", { for: "chercher-carte", classe: "invisible", texte: "Chercher sur la carte" }), el("div", { classe: "champ" }, icone("loupe"), champ), el("div", { "aria-live": "polite" }, liste2));
  }
  /* la carte en petit, dans le constat */
  function vignetteCarte() {
    if (!S2.fini || !S2.l.length) return null;
    let T2 = etatCarte();
    if (!T2.reste.arrets) return null;
    let toile = el("canvas", { "aria-hidden": "true" }),
      b = el(
        "button",
        { type: "button", classe: "vers-carte", id: "vers-carte", surclick: ouvrirCarte },
        toile,
        el("span", {}, icone("plan"), el("strong", { texte: "Nettoyer" }), el("small", { texte: "La carte guide, arrêt par arrêt. " + pluriel(T2.reste.arrets, "arrêt", "arrêts") + (T2.reste.gain ? ", " + volume(T2.reste.gain) + " à gagner" : "") + "." })),
      );
    requestAnimationFrame(() => {
      let w = b.clientWidth,
        h = 88;
      if (!w || !toile.isConnected || !S2 || S2.carte || S2.T !== T2) return;
      let dpr = Math.min(2, window.devicePixelRatio || 1),
        F3 = { ...T2, M: T2.M, W: 1200, H: (1200 * h) / w };
      ((toile.width = w * dpr), (toile.height = h * dpr));
      disposerCarte(T2.M.r, 0, 0, F3.W, F3.H);
      compterCarte();
      let ctx = toile.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      F3.legs = T2.trajet.map((a, i2) => cheminCarte(T2.M, i2 ? cibleDe(T2.trajet[i2 - 1]) : null, cibleDe(a)));
      F3.vif = T2.vif;
      peindreCarte(ctx, F3, { k: w / 1200, tx: 0, ty: 0 }, w, h, { texte: !1, epais: 0.55 });
      ((T2.W = 0), (T2.legs = null), (T2.vue = null));
    });
    return b;
  }
  /* RG-113 : tout le chemin en trois étapes, dans l'ordre. Le reste du constat se déplie. */
  function etapesConstat() {
    if (!S2.fini) return null;
    let un = [vignetteCarte()].filter(Boolean),
      g = S2.P && S2.P.part !== null ? S2.P.maintenant.gestes : null,
      etape = (ic, t, dit, p, f) => el("button", { type: "button", classe: "etape-constat", ...p, surclick: f }, icone(ic), el("span", {}, el("strong", { texte: t }), el("small", { texte: dit })));
    return el(
      "ol",
      { classe: "etapes-constat", "aria-label": "Les étapes" },
      un.length ? el("li", {}, un) : null,
      g !== null
        ? el("li", {}, etape("dossier", "Ranger", g ? pluriel(g, "déplacement", "déplacements") + " à faire, le reste ne bouge pas." : "Tout est déjà à sa place.", { id: "vers-plan", "data-cle": "plan", "aria-current": S2.choisi === "plan" ? "true" : null }, () => (choisir("plan", !0), $("droite").focus({ preventScroll: !0 }))))
        : null,
      el(
        "li",
        {},
        etape(
          "etoile",
          "Révéler les trésors",
          (F2.tresors || []).length ? pluriel(F2.tresors.length, "donnée choisie", "données choisies") + "." : "Les données qui rendraient service à d’autres.",
          { id: "vers-tresors", "data-cle": "tresors", "aria-current": S2.choisi === "tresors" ? "true" : null },
          () => (choisir("tresors", !0), $("droite").focus({ preventScroll: !0 })),
        ),
      ),
      el("li", {}, etape("bulle", "En parler", "Avec la direction. La trame est déjà remplie.", { id: "vers-direction" }, X2.direction)),
    );
  }
  function feuilleDeRoute() {
    let T2 = S2.T,
      l = T2.trajet;
    telecharger(
      "Feuille de route " + nomSur(S2.racine, 40) + " " + iso2() + ".docx",
      word(
        [
          titre("Feuille de route : " + S2.racine),
          para(pluriel(l.length, "arrêt", "arrêts") + ", dans l’ordre. Un arrêt : un dossier où tout se fait d’un coup. Cocher au fur et à mesure."),
          tableau(
            [
              ["Arrêt", 900],
              ["Dossier", 4200],
              ["À faire", 4500],
              ["Détail", 4900],
            ],
            l.map((a, i2) => [
              "☐ " + (i2 + 1),
              adresseDe(a.noeud).texte,
              consigneArret(a) + ".",
              [a.garde ? a.garde.note : "", a.taches.map((t) => pluriel(t.fichiers.length, TACHES[t.cle][1], TACHES[t.cle][2])).join(", ") + (a.taches.length ? "." : "")].filter(Boolean).join(" "),
            ]),
          ),
          inter("Trois précautions"),
          puce("Avant de supprimer beaucoup de fichiers, prévenir l’informatique : une sauvegarde rattrape une erreur."),
          puce("Durée de conservation dépassée : ne rien supprimer sans le visa des Archives départementales."),
          puce("Données de personnes : vérifier d’abord qui peut ouvrir le dossier."),
        ],
        { paysage: !0, nom: "Feuille de route", pied: pied(X2.version, Date.now()) },
      ),
      WORD2,
    );
    annoncer("La feuille de route est dans les téléchargements.");
  }
  /* RG-107 : ce qui a été mis de côté par l'édition nettoyage ne revient pas dans le constat.
     Reconnu à son dossier et à la note qu'il contient : un dossier « A supprimer » fait à la main reste lu normalement. */
  var COTE = "_A supprimer",
    NOTE_COTE = "A lire - fichiers mis de cote.txt",
    coteLue = null;
  function separerCote(l, chemin = (x3) => x3[0]) {
    let marques = new Set();
    for (let x3 of l) {
      let c = chemin(x3);
      c.endsWith(COTE + "/" + NOTE_COTE) && marques.add(c.slice(0, -NOTE_COTE.length));
    }
    if (!marques.size) return { reste: l, cote: null };
    let cote = { fichiers: [], o: 0, depuis: 0 },
      reste = l.filter((x3) => {
        let c = chemin(x3),
          k = c.lastIndexOf("/") + 1;
        if (!k || !marques.has(c.slice(0, k))) return !0;
        let f = Array.isArray(x3) ? x3[1] : x3;
        if (c.slice(k) === NOTE_COTE) cote.depuis = Math.max(cote.depuis, f.lastModified || f.m || 0);
        else (cote.fichiers.push(c), (cote.o += f.size || f.o || 0));
        return !1;
      });
    return { reste, cote: cote.fichiers.length ? cote : null };
  }
  function ligneCote() {
    let k = S2.cote;
    return k
      ? el(
          "p",
          { classe: "note mis-de-cote" },
          pluriel(k.fichiers.length, "fichier déjà mis de côté", "fichiers déjà mis de côté") + (k.o ? ", " + volume(k.o) : "") + (k.depuis ? ", le " + new Date(k.depuis).toLocaleDateString("fr-FR") : "") + ". Ils attendent dans « " + COTE + " ». ",
          X2.remettre ? bouton("lien", "Les remettre en place", X2.remettre, null, { id: "remettre-cote" }) : null,
        )
      : null;
  }
  /* ==========================================================================
     LES TRÉSORS (RG-114 à RG-117) — ajouté en 0.15.0
     Nettoyer ne suffit pas. L'agent désigne deux ou trois données qui serviraient à d'autres : à qui, et pour quoi.
     L'outil dit ce qui est prêt et ce qui manque. Réunies, les fiches donnent un premier inventaire venu du terrain.
     ========================================================================== */
  var PUBLICS = [
      ["usagers", "Les habitants"],
      ["communes", "Les communes"],
      ["partenaires", "Les associations et partenaires"],
      ["agents", "Les autres services"],
      ["elus", "Les élus"],
    ],
    TRESORS_MAX = 5,
    AN_TRESOR = 31557600000,
    relireTresors = (l) =>
      L2(l, TRESORS_MAX)
        .map((x3) => O(x3))
        .filter((x3) => x3.nom || x3.chemin)
        .map((x3) => ({
          racine: T(x3.racine, 200),
          chemin: T(x3.chemin, 400),
          nom: T(x3.nom, 160),
          pour: PUBLICS.map((p) => p[0]).filter((p) => L2(x3.pour, 9).includes(p)),
          usage: T(x3.usage, 200),
          responsable: T(x3.responsable, 200),
          contredit: !!x3.contredit,
        })),
    titreTresor = (x3) => (x3.chemin ? titreDepuisNom(x3.nom) : x3.nom),
    pourQui = (x3) => PUBLICS.filter((p) => x3.pour.includes(p[0])).map((p) => p[1]),
    /* le tableau décrit par la fiche, ou rien si le trésor est un dossier, des photos, un savoir-faire */
    tableDuTresor = (f, x3) => (x3.chemin ? ficheEtGeo(f).tableaux.find((t) => t.chemin === x3.chemin && (f.dossiers.length < 2 || !t.geo || t.geo.racine === x3.racine)) : null);
  /* RG-115 : prêt à servir ? Cinq conditions, vues par l'outil ou écrites par l'agent. */
  function etatTresor(f, x3, maintenant = Date.now()) {
    let t = tableDuTresor(f, x3),
      c = (t && t.cat) || {},
      responsable = c.responsable || x3.responsable,
      l = [];
    if (t) {
      t.geo || l.push(t.graves ? { ok: !1, dit: pl(t.graves, "défaut fausse", "défauts faussent") + " les résultats" } : { ok: !0, dit: "Aucun défaut repéré qui fausse les résultats" });
      l.push(x3.contredit ? { ok: !1, dit: "Une autre liste dit autre chose" } : { ok: !0, dit: "Pas d’autre liste qui la contredit dans ce dossier" });
      l.push(!t.date ? { ok: !1, dit: "Date de mise à jour inconnue" } : maintenant - t.date < AN_TRESOR ? { ok: !0, dit: "Mise à jour depuis moins d’un an" } : { ok: !1, dit: "Pas modifiée depuis le " + court(t.date) });
    }
    l.push(responsable ? { ok: !0, dit: "Qui en répond : " + responsable } : { ok: !1, dit: "Personne n’en répond encore" });
    t && l.push(c.acces ? { ok: !0, dit: "Qui peut la consulter : " + choixDe(ACCES, c.acces).toLowerCase() } : { ok: !1, dit: "Qui peut la consulter ? À préciser" });
    return {
      l,
      ok: l.filter((y) => y.ok).length,
      manque: l.filter((y) => !y.ok).map((y) => y.dit),
      garde: t && t.perso.length ? (sensibleT(t) ? "Données sensibles : elles restent entre les personnes habilitées. Voir le délégué à la protection des données." : "Contient des données de personnes : à retirer avant de partager.") : "",
    };
  }
  /* RG-114 : les idées de l'outil. Des règles simples et dites, pour lancer la réflexion ; le choix reste à l'agent. */
  function ideesTresors(jeux, { pris = [], enTrop = new Set(), maintenant = Date.now() } = {}) {
    return jeux
      .filter((t) => !sensibleT(t) && !pris.includes(t.chemin) && !enTrop.has(t.chemin) && (t.geo || t.lignes >= 10))
      .map((t) => {
        let cles = clesDe(t),
          lieux = lieuxDe(t),
          recent = t.date && maintenant - t.date < AN_TRESOR,
          pourquoi = [t.geo ? "données géographiques" : pl(t.lignes, "ligne", "lignes")];
        (cles.length || lieux.length || t.geo) && pourquoi.push(t.geo || lieux.length ? "se place sur une carte" : "se relie à d’autres listes");
        recent && pourquoi.push("tenue à jour");
        return { t, pourquoi: pourquoi.join(", "), note: (cles.length ? 3 : 0) + (lieux.length || t.geo ? 2 : 0) + (recent ? 2 : 0) + (t.lignes >= 50 ? 1 : 0) - (t.perso.length ? 2 : 0) };
      })
      .sort((a, b) => b.note - a.note || b.t.lignes - a.t.lignes || (a.t.chemin < b.t.chemin ? -1 : 1));
  }
  var tresorsDe = (fiches2) => fiches2.flatMap((f) => (f.tresors || []).map((x3) => ({ x: x3, direction: f.direction || "Sans nom", etat: etatTresor(f, x3) })));
  function tresorsCsv(fiches2) {
    return csv([
      ["Direction", "Trésor", "À qui il servirait", "Pour faire quoi", "Où il se trouve", "Ce qui est prêt", "Ce qui manque", "Précaution"],
      ...tresorsDe(fiches2).map(({ x: x3, direction: d, etat: e }) => [
        d,
        titreTresor(x3),
        pourQui(x3).join(", "),
        x3.usage,
        [x3.racine, x3.chemin].filter(Boolean).join("/"),
        e.l.filter((y) => y.ok).map((y) => y.dit).join(" ; "),
        e.manque.join(" ; "),
        e.garde,
      ]),
    ]);
  }
  /* une ligne par trésor, pour les documents Word */
  var lignesTresors = (fiches2, avecDirection) =>
    tresorsDe(fiches2).map(({ x: x3, direction: d, etat: e }) => [
      titreTresor(x3) + (avecDirection ? "\n" + d : ""),
      pourQui(x3).join(", ") || "à préciser",
      x3.usage || "à préciser",
      [e.manque.join("\n") || "Rien : prêt à servir", e.garde].filter(Boolean).join("\n"),
    ]),
    COLONNES_TRESORS = [
      ["Trésor", 2300],
      ["À qui il servirait", 1900],
      ["Pour faire quoi", 2700],
      ["Ce qui manque encore", 2840],
    ];
  function tresorsWord(f, version) {
    return word(
      [
        titre("Les trésors" + (f.direction ? " : " + f.direction : "")),
        para("Des données tenues chaque jour, et qui pourraient servir à d’autres. Choisies par les agents qui les connaissent."),
        tableau(COLONNES_TRESORS, lignesTresors([f], !1)),
        inter("Et maintenant"),
        puce("En parler avec la direction : quel trésor partager en premier, et avec qui ?"),
        puce("Lever ce qui manque. Une donnée sans responsable finit par ne plus être à jour."),
        puce("Avant tout partage de données de personnes : l’avis du délégué à la protection des données."),
      ],
      { nom: "Les trésors", pied: pied(version, Date.now()) },
    );
  }
  function panneauTresors() {
    F2.tresors = F2.tresors || [];
    let jeux = jeuxDuConstat(),
      contredits = new Set(S2.C.liste.filter((c) => c.cle === "contraires").flatMap((c) => c.paires.flatMap((p) => [p.a.chemin, p.b.chemin]))),
      enTrop = new Set(S2.l.filter((f) => /^(libre|visa)$/.test(f.quoi)).map((f) => f.c)),
      noter = () => (mo(!0), entete()),
      refaire = (id) => {
        (noter(), droite(!1), gauche());
        let b = $(id);
        b && b.focus({ preventScroll: !1 });
      },
      ajouter2 = (x3) => {
        if (F2.tresors.length >= TRESORS_MAX) return annoncer("Cinq au plus : garder ceux qui rendraient le plus service.");
        (F2.tresors.push({ racine: S2.racine, chemin: "", nom: "", pour: [], usage: "", responsable: "", contredit: !1, ...x3 }), refaire("tresor-" + (F2.tresors.length - 1)));
      },
      carte = (x3, k) => {
        let t = tableDuTresor(F2, x3),
          c = t && t.cat,
          etat = el("div", { classe: "etat-tresor" }),
          dire3 = () => {
            x3.contredit = x3.chemin ? contredits.has(x3.chemin) : !1;
            let e = etatTresor(F2, x3);
            etat.replaceChildren(
              ...[
                el("p", { classe: "compte-tresor" }, el("strong", { texte: e.manque.length ? "Prêt à servir : " + e.ok + " sur " + e.l.length : "Prêt à servir" })),
                el("ul", { classe: "conditions-tresor" }, e.l.map((y) => el("li", { classe: y.ok ? "ok" : "non" }, icone(y.ok ? "coche" : "croix"), el("span", { texte: y.dit })))),
                e.garde ? el("p", { classe: "attention", texte: e.garde }) : null,
              ].filter(Boolean),
            );
          },
          champ = (cle, dit, exemple2, objet, id) => {
            let i2 = el("input", { type: "text", classe: "saisie", id, maxlength: "200", placeholder: exemple2 });
            ((i2.value = objet[cle] || ""), i2.addEventListener("input", () => ((objet[cle] = i2.value.trim()), noter(), dire3())));
            return el("div", {}, el("label", { classe: "etiquette", for: id, texte: dit }), i2);
          };
        dire3();
        return el(
          "article",
          { classe: "tresor", "aria-labelledby": "tresor-" + k },
          el("div", { classe: "tete-tresor" }, icone("etoile"), el("div", {}, el("h3", { id: "tresor-" + k, tabindex: "-1", texte: titreTresor(x3) }), x3.chemin ? el("small", { texte: x3.chemin.split("/").slice(0, -1).join(" › ") || "À l’entrée du partage" }) : null), bouton("lien", "Retirer", () => (F2.tresors.splice(k, 1), refaire("titre-tresors")), null, { "aria-label": "Retirer " + titreTresor(x3) })),
          el(
            "fieldset",
            { classe: "a-qui" },
            el("legend", { texte: "À qui cela servirait ?" }),
            PUBLICS.map(([v, n]) => {
              let i2 = el("input", { type: "checkbox", id: "pour-" + k + "-" + v, checked: x3.pour.includes(v) });
              i2.addEventListener("change", () => ((x3.pour = PUBLICS.map((p) => p[0]).filter((p) => (p === v ? i2.checked : x3.pour.includes(p)))), noter()));
              return el("label", { for: "pour-" + k + "-" + v }, i2, n);
            }),
          ),
          el(
            "div",
            { classe: "deux-champs" },
            champ("usage", "Pour faire quoi ?", "Exemple : trouver un club près de chez soi", x3, "usage-" + k),
            champ("responsable", "Qui en répond ? (une fonction, pas un nom)", "Exemple : chef du service des sports", c || x3, "repond-" + k),
          ),
          etat,
        );
      },
      idees = ideesTresors(jeux, { pris: F2.tresors.map((x3) => x3.chemin), enTrop }),
      sensibles = jeux.filter(sensibleT).length,
      autre = el("input", { type: "text", classe: "saisie", id: "autre-tresor", maxlength: "160", placeholder: "Exemple : photos des ponts depuis 1980" }),
      ajouterAutre = () => (autre.value.trim() ? ajouter2({ nom: autre.value.trim() }) : autre.focus()),
      ligne2 = ({ t, pourquoi }) =>
        el(
          "li",
          { classe: "fichier-ligne" },
          el("span", { classe: "fichier-nom" }, el("strong", { texte: titreDepuisNom(t.nom) }), el("small", { texte: pourquoi }), el("small", { texte: t.chemin })),
          bouton("bouton", "Choisir", () => ajouter2({ chemin: t.chemin, nom: t.nom }), "plus", { "aria-label": "Choisir " + titreDepuisNom(t.nom) }),
        );
    autre.addEventListener("keydown", (e) => e.key === "Enter" && ajouterAutre());
    return [
      el(
        "header",
        { classe: "tete-constat n1" },
        el("h2", { id: "titre-tresors", tabindex: "-1", texte: "Révéler les trésors" }),
        el("p", { texte: "Une liste tenue ici chaque jour peut rendre service ailleurs : à un habitant, à une commune, à un autre service. Seuls les agents qui la connaissent peuvent le dire." }),
        el("p", { classe: "faire" }, el("b", { texte: "Que faire ? " }), "En choisir deux ou trois. Dire à qui elles serviraient, et pour quoi."),
        F2.tresors.length ? el("div", { classe: "actions" }, bouton("bouton principal", "Les trésors (Word)", () => (telecharger("Tresors " + nomSur(S2.racine, 40) + ".docx", tresorsWord(F2, X2.version), WORD2), annoncer("C’est prêt, dans les téléchargements.")), "baisser", { id: "tresors-word" })) : null,
      ),
      el(
        "div",
        { classe: "corps-constat" },
        F2.tresors.map(carte),
        F2.tresors.length < TRESORS_MAX
          ? [
              idees.length ? el("h3", { classe: "partie", texte: F2.tresors.length ? "D’autres idées dans ce dossier" : "Des idées, repérées dans ce dossier" }) : null,
              idees.length ? el("ul", { classe: "fichiers idees" }, idees.slice(0, F2.tresors.length > 2 ? 3 : 6).map(ligne2)) : null,
              el("h3", { classe: "partie", texte: idees.length ? "Autre chose ?" : "Quelle donnée rendrait service ?" }),
              el("div", { classe: "autre-tresor" }, el("label", { classe: "invisible", for: "autre-tresor", texte: "Autre chose : un dossier, des photos, des plans" }), autre, bouton("bouton", "Ajouter", ajouterAutre, "plus", { id: "ajouter-tresor" })),
              el("p", { classe: "note", texte: "Un dossier, des photos, des plans, un savoir-faire écrit : tout peut compter." }),
            ].filter(Boolean)
          : null,
        sensibles ? el("p", { classe: "note", texte: pluriel(sensibles, "tableau sensible n’est pas proposé", "tableaux sensibles ne sont pas proposés") + " : ces données protègent des personnes." }) : null,
        el("p", { classe: "note", texte: "Les réponses partent dans la fiche à réunir avec celles des autres directions. Pas de nom de personne." }),
      ),
    ].map((x3) => x3);
  }
  function pied2() {
    let p = $("cadre-pied");
    p &&
      p.replaceChildren(
        ...(S2.lecture
          ? [
              el("span", { id: "lu", role: "status" }),
              el("div", { classe: "jauge", "aria-hidden": "true" }, el("span")),
              bouton("lien", "Arrêter", () => {
                ((S2.lecture = null), finir2());
              }),
            ]
          : [
              el("span", {
                id: "lu",
                role: "status",
                texte:
                  (S2.releve
                    ? "Relevé de la DSI. "
                    : S2.rates
                      ? pluriel(S2.rates, "fichier inaccessible", "fichiers inaccessibles") + " pendant la lecture. "
                      : "Tout est lu. ") + "Aucun fichier n’a été modifié.",
              }),
            ]),
        el("span", { classe: "ressort" }),
        S2.fini
          ? bouton(
              "bouton",
              "Le constat (Word)",
              () => {
                (telecharger(
                  "Constat " + nomSur(S2.racine, 40) + " " + iso2() + ".docx",
                  constatWord({ racine: S2.racine, l: S2.l, tableaux: S2.tableaux, C: { ...S2.C, ia: iaDuConstat() }, resume: resume(S2.l, S2.tableaux, S2.C), P: S2.P, cat: jeuxDuConstat() }, X2.version),
                  WORD2,
                ),
                  annoncer("Le constat est dans les téléchargements."));
              },
              "baisser",
              { id: "constat-word" },
            )
          : "",
        X2.changer(),
      );
  }
  function dire2(n, ms) {
    let p = $("cadre-pied");
    if (!p) return;
    p.querySelector(".jauge") || pied2();
    let t = $("lu"),
      reste = n > 30 && ms > 4e3 ? (ms / n) * (S2.total - n) : 0;
    ((t.textContent = "Lecture : " + nb3(n) + " sur " + nb3(S2.total) + (reste > 9e4 ? ", encore " + Math.round(reste / 6e4) + " minutes environ" : "")),
      (p.querySelector(".jauge span").style.width = Math.round((100 * n) / Math.max(1, S2.total)) + "%"));
  }
  var ORGANISMES = /^(Associations|Marchés et fournisseurs|Organismes|Subventions|Collèges et élèves|Communes)$/;
  function catalogue(fiches2) {
    return fiches2.flatMap((f, d) => [
      ...f.tableaux.map((t) => ({
        d,
        direction: f.direction,
        source: "Tableau",
        nom: t.nom,
        lieu: t.chemin,
        objet: t.objet,
        lignes: t.lignes,
        colonnes: t.colonnes,
        perso: t.perso,
        graves: t.graves,
        complet: t.criteres.complet,
        recent: t.recent || t.date,
        empreintes: t.empreintes,
        titres: t.cols.map((c) => plierMot(c.titre)).filter(Boolean),
        cles: [...new Set(t.cols.map((c) => c.nature).filter((n) => /^(siret|siren|uai|insee)$/.test(n)))],
      })),
      ...f.bases.flatMap((b) =>
        b.tables.map((t) => ({
          d,
          direction: f.direction,
          source: "Base " + b.nom,
          nom: t.nom,
          lieu: b.nom,
          objet: t.objet,
          lignes: t.lignes || 0,
          colonnes: t.cols.length,
          perso: [...new Set(t.cols.map((c) => c.perso).filter(Boolean))],
          graves: 0,
          complet: null,
          recent: 0,
          empreintes: null,
          titres: t.cols.map((c) => plierMot(c.titre)).filter(Boolean),
          cles: [...new Set(t.cols.map((c) => (/\b(siret|siren|uai|insee)\b/.exec(plierMot(c.titre)) || [])[1]).filter(Boolean))],
        })),
      ),
    ]);
  }
  var proche = (a, b) => {
    let A = new Set(a),
      B = new Set(b),
      n = [...A].filter((x3) => B.has(x3)).length;
    return Math.min(A.size, B.size) < 4 ? 0 : n / (A.size + B.size - n);
  };
  function donneesPartagees(cat) {
    let par = new Map();
    for (let x3 of cat) x3.objet && x3.lignes && (par.has(x3.objet) || par.set(x3.objet, []), par.get(x3.objet).push(x3));
    let l = [];
    for (let [objet, items] of par) {
      let dirs = [...new Set(items.map((x3) => x3.d))];
      if (dirs.length < 2) continue;
      let paires = [];
      for (let i2 = 0; i2 < items.length; i2++)
        for (let j = i2 + 1; j < items.length; j++) {
          let a = items[i2],
            b = items[j];
          if (a.d === b.d) continue;
          let r = recouvrement(a.empreintes, b.empreintes),
            c = proche(a.titres, b.titres);
          (r >= 0.2 || c >= 0.5) && paires.push({ a, b, r, c });
        }
      paires.sort((x3, y) => y.r - x3.r || y.c - x3.c);
      let ref = [...items]
        .filter((x3) => x3.source !== "Tableau")
        .concat(items.filter((x3) => x3.source === "Tableau"))
        .sort(
          (x3, y) =>
            (y.source !== "Tableau") - (x3.source !== "Tableau") ||
            (y.cles.length > 0) - (x3.cles.length > 0) ||
            y.lignes - x3.lignes ||
            x3.graves / Math.max(1, x3.lignes) - y.graves / Math.max(1, y.lignes),
        )[0];
      l.push({
        objet,
        items,
        directions: dirs.map((d) => items.find((x3) => x3.d === d).direction),
        paires: paires.slice(0, 20),
        force: paires.length ? Math.max(paires[0].r, paires[0].c * 0.8) : 0,
        piste: ref,
        sansCle: ORGANISMES.test(objet) ? items.filter((x3) => !x3.cles.length).length : 0,
      });
    }
    return l.sort((a, b) => b.force - a.force || b.directions.length - a.directions.length || b.items.length - a.items.length);
  }
  function sourcesDeclarees(fiches2) {
    let par = new Map();
    return (
      fiches2.forEach((f) =>
        f.essentielles.forEach((e) => {
          let k = e.objet || plierMot(e.nom);
          k && (par.has(k) || par.set(k, { nom: e.objet || e.nom, l: [] }), par.get(k).l.push({ direction: f.direction, ...e }));
        }),
      ),
      [...par.values()]
        .map((x3) => {
          let s = new Set(x3.l.map((e) => plierMot(e.source)).filter(Boolean)),
            d = new Set(x3.l.map((e) => e.direction));
          return {
            ...x3,
            directions: d.size,
            etat: d.size > 1 && s.size > 1 ? "conflit" : x3.l.some((e) => !e.source || !e.responsable) ? "incomplet" : "net",
          };
        })
        .sort((a, b) => ["conflit", "incomplet", "net"].indexOf(a.etat) - ["conflit", "incomplet", "net"].indexOf(b.etat))
    );
  }
  function ensemble(fiches2) {
    let vues = fiches2.map(vueDe),
      cat = catalogue(fiches2),
      actions2 = new Map(),
      usages = new Map();
    vues.forEach((v, i2) => {
      (v.plan.forEach((a) => {
        (actions2.has(a.cle) || actions2.set(a.cle, { ...a, par: [] }), actions2.get(a.cle).par.push([fiches2[i2].direction, a.ampleur]));
      }),
        v.usages.forEach((u) => {
          (usages.has(u.cle) || usages.set(u.cle, { ...u, par: [] }),
            usages.get(u.cle).par.push({ direction: fiches2[i2].direction, etat: u.etat, manque: u.manque, inconnu: u.inconnu }));
        }));
    });
    let partagees = donneesPartagees(cat);
    partagees.some((p) => p.force) &&
      actions2.set("source", {
        cle: "source",
        titre: "Choisir une source unique pour les données tenues à plusieurs endroits",
        utilite: 3,
        effort: 2,
        qui: "Les directions concernées, avec la DSI",
        par: partagees.filter((p) => p.force).map((p) => [p.objet, p.directions.join(", ")]),
      });
    let rang = (a) => [a.effort - a.utilite, -a.utilite, -a.par.length],
      cmp = (x3, y) => {
        let a = rang(x3),
          b = rang(y);
        for (let i2 = 0; i2 < 3; i2++) if (a[i2] !== b[i2]) return a[i2] - b[i2];
        return 0;
      };
    return {
      fiches: fiches2,
      vues,
      cat,
      partagees,
      declarees: sourcesDeclarees(fiches2),
      plan: planEnsemble(fiches2),
      actions: [...actions2.values()].sort((a, b) => (a.cle === "source" ? -1 : 0) - (b.cle === "source" ? -1 : 0) || cmp(a, b)),
      usages: [...usages.values()],
      matrice: SUJETS.map((s) => ({ ...s, n: vues.map((v) => v.niveaux[s.cle]) })),
      totaux: {
        fichiers: vues.reduce((s, v) => s + v.fichiers, 0),
        octets: vues.reduce((s, v) => s + v.octets, 0),
        tableaux: vues.reduce((s, v) => s + v.tableaux, 0),
        lignes: vues.reduce((s, v) => s + v.lignes, 0),
        tables: vues.reduce((s, v) => s + v.tables, 0),
        sensibles: cat.filter((x3) => x3.perso.includes("sensible") || x3.perso.includes("social")).length,
      },
    };
  }
  /* ==========================================================================
     LE PLAN COMMUN (RG-58 à RG-64) — ajouté en 0.6.0
     Un seul plan de classement pour toute l'administration, et une place proposée pour chaque fichier.
     Des règles et des mots, écrits dans un fichier lisible (plan-commun.csv). Aucune IA, aucun déplacement.
     ========================================================================== */
  /* Trois mots pour en parler : un « grand dossier », un « sous-dossier », un « tiroir ». Rien d'autre à apprendre. */
  var TIROIRS = [
      {
        nom: "1 Règles et modèles",
        court: "Règles et modèles",
        sert: "Ce qui est valable aujourd’hui : règles, modèles, modes d’emploi",
        garde: "Tant que c’est valable",
        ia: "Une IA peut s’y fier",
      },
      {
        nom: "2 En cours",
        court: "En cours",
        sert: "Le travail du moment, un dossier par affaire ou par année",
        garde: "Jusqu’à la fin de l’affaire",
        ia: "Une IA peut aider, si l’agent le demande",
      },
      {
        nom: "3 Tableaux de suivi",
        court: "Tableaux",
        sert: "Les listes et les tableaux tenus à jour",
        garde: "Tant qu’ils servent",
        ia: "Une IA peut lire, si le responsable l’autorise",
      },
      {
        nom: "4 Terminé",
        court: "Terminé",
        sert: "Les affaires finies. On ne les modifie plus",
        garde: "Jusqu’à la date fixée avec les Archives",
        ia: "Pas d’IA : ce n’est plus à jour",
      },
    ],
    /* Type de document reconnu par les durées de conservation → sous-dossier du plan */
    RUBRIQUE_DU_TYPE = {
      "Délibérations": "011",
      "Procès-verbaux et comptes rendus d’assemblée ou de commission": "011",
      "Arrêtés": "013",
      "Arrêtés temporaires (voirie)": "153",
      "Recueil des actes administratifs": "011",
      "Convocations et dossiers préparatoires de séance": "011",
      "Bordereaux d’envoi au contrôle de légalité": "011",
      "Discours, cartes de vœux, audiences": "012",
      "Budgets, comptes administratifs, comptes de gestion": "031",
      "Préparation du budget": "031",
      "Grand livre": "032",
      "Suivi budgétaire et trésorerie": "031",
      "Factures": "032",
      "Mandats et bordereaux de mandats": "032",
      "Titres de recettes": "032",
      "Bons de commande": "032",
      "Bons de livraison": "032",
      "Emprunts, garanties et lignes de trésorerie": "034",
      "Subventions demandées sans suite": "033",
      "Subventions": "033",
      "Offres et candidatures non retenues": "041",
      "Dossier de consultation des entreprises": "041",
      "Procédures infructueuses ou sans suite": "041",
      "Analyse des offres et procédure de passation": "041",
      "Ordres de service, plannings de travaux": "042",
      "Pièces de marché": "042",
      "Demandes de congés et d’absence": "053",
      "Fiches horaires et pointages": "053",
      "Bulletins de paie": "052",
      "Frais de déplacement et ordres de mission": "032",
      "Recrutement : candidatures et jurys": "051",
      "Demandes et attestations de formation": "054",
      "Plans et bilans de formation": "054",
      "Convocations aux visites médicales": "055",
      "Dossiers et arrêtés de carrière": "052",
      "Demandes de stage refusées": "051",
      "Rapports de stage": "051",
      "Bilan social": "056",
      "Instances du personnel": "056",
      "Saisies sur salaire": "052",
      "Acquisitions et ventes de biens": "073",
      "Locations et mises à disposition": "073",
      "Amiante, radon, salubrité": "071",
      "Commission de sécurité": "075",
      "Permis de construire et déclarations de travaux": "072",
      "Entretien courant des bâtiments": "071",
      "Carnets de bord, carburant, plannings de véhicules": "074",
      "Cartes grises et cessions de véhicules": "074",
      "Inventaires": "074",
      "Contentieux": "061",
      "Consultations juridiques": "061",
      "Polices d’assurance": "062",
      "Sinistres": "062",
      "Maquettes et préparations de publications": "091",
      "Affiches, plaquettes, publications": "091",
      "Revues de presse": "092",
      "Autorisations de droit à l’image": "091",
      "Correspondance avec les prestataires informatiques": "081",
      "Schéma directeur informatique": "082",
      "Bordereaux d’élimination et de versement": "024"
    },
    ENTETE_PLAN = ["Code", "Nom", "Exemples", "Mots qui y conduisent", "Mots moins sûrs", "Mots de tous les jours", "Accès réservé", "Thème INSPIRE possible", "Politique votée"],
    SANS_SENS =
      /^(projets?|dossiers?|documents?|suivis?|general|generalites|commun|communs|partages?|fichiers?|travail|en cours|equipe|notes?|donnees|tableaux|travaux en cours|archives?|bureautique|public|echanges?|services?|a lire)$/,
    ORGANIGRAMME = /^(direction|service(?! publics?\b)|pole|unite|cellule|dga|miss|mission(?! locale))\b/,
    /* « Ressources communes » veut dire partagées, pas « des communes » */
    PARTAGE = /^(ressources?|dossiers?|espaces?|documents?|donnees) (communs?|communes|partages?|partagees)$/,
    DE_MANDAT = /\bprojets? (de mandat|d administration)\b/,
    /* « 12-Inclusion numérique_donnees_deplacees_EQUIPE » : seul le début dit le sujet */
    COMMISSION = /^commissions? [a-z]\b/,
    /* le nom d'un dossier annonce des données de personnes */
    politiqueDuNom = (d) => {
      let m = /^\s*(?:\d{1,3}\s*[._\-)]?\s*)?([A-G]0\d)[a-z]?(?=[\s_-]+\S|$)/.exec(d);
      return (m && lePlan().politiques.get(m[1])) || "";
    },
    A_PROTEGER = /\b(contraventions?|infractions?|amendes?(?! de police)|sanctions?|disciplinaires?|dossiers? (d )?(agents?|individuels?|medicaux)|heures supplementaires|paies?|bulletins? de salaire|arrets? maladie|accidents? (de service|du travail)|mineurs?|mna|enfants? (places?|confies?)|informations? preoccupantes?|crip|beneficiaires?|allocataires?|stagiaires?|candidatures?|cv|radicalisation|video(protection|surveillance)|intrusions?|gardes? a vue|violences? (conjugales?|intrafamiliales?|faites aux femmes)|expulsions?|surendettement|recours rsa|indus?)\b/,
    raisonDeProteger = (d) => {
      let q = plierMot(d);
      return /\b(contravention|infraction|amende(?!s? de police))/.test(q)
        ? "Infractions : données encadrées par l’article 10 du RGPD."
        : /\b(video(protection|surveillance)|intrusion)/.test(q)
          ? "Sécurité des lieux : ces informations aideraient une personne malveillante."
          : /\bradicalisation/.test(q)
            ? "Sujet très sensible : seules les personnes chargées du dossier y ont accès."
            : "Données de personnes : seuls les agents qui en ont besoin y ont accès.";
    },
    /* ce qui quitte un sujet pour son dossier commun : factures, marchés, agents. La règle du mémo. */
    DE_GESTION = /^(032|04\d|051|052|053)$/,
    /* le tiroir, quand le nom d'un dossier le dit */
    DIT_TERMINE = /^(anciens?|anciennes?|vieux)\b|\banciens? (marches?|contrats?|versions?)\b|^(00 )?archives?( (a trier|pour tri|anciennes?))?$|\bcovid\b/,
    DIT_REGLES = /\b(modes? operatoires?|reglementations?|reglementaires?|documentation|veille|logos?|deliberations?|doctrine)\b/,
    DIT_TABLEAUX = /\b(statistiques?|bases? de don+e+es|registres?|inventaires?|recensements?|coordonnees|contacts|suivis?|etats? (des )?dossiers?|cartographie|observatoire|annuaires?)\b/,
    /* des compartiments que tout sujet possède : les retrouver partout est normal */
    COMPARTIMENT = /^(documentation|pilotage|projets?|communication|formations?|budgets?|partenaires?|statistiques?|bilans?|suivis?|reunions?|comptes? rendus?|cr reunions?|deliberations?|cartographie|logos?|courriers?|photos?|plans?|notes?|evenementiel|animations?|technique|conventions?|factures?|marches?|achats?|reglementation)\b/,
    TERRITOIRE = /^(cc|ca|cu|communaute|syndicat|siaep|sivom|sivu)\b|\bmetropole$/,
    /* « 202504 - annulé - kermesse » : une date, un état, un sujet */
    DATE_ETAT = /^\s*((?:19|20)\d\d)(?:-?(0[1-9]|1[0-2])(?:-?(0[1-9]|[12]\d|3[01]))?)?\s*[-_ ]+\s*(?:(en[ _]cours|valid[ée]e?|report[ée]e?|annul[ée]e?|abandonn[ée]e?|v?[ _]?finie?|termin[ée]e?|clos|close|cl[ôo]tur[ée]e?)\s*[-_]+\s*)?/i,
    etatDit = (d) => {
      let m = DATE_ETAT.exec(d);
      if (!m || !m[4]) return null;
      let q = plierMot(m[4]);
      return { q: /cours/.test(q) ? "cours" : /report/.test(q) ? "reporte" : /annul|abandon/.test(q) ? "annule" : /valid/.test(q) ? "valide" : "fini", an: Number(m[1]), mois: Number(m[2] || 12) };
    },
    /* la date d'abord, écrite partout pareil ; l'état part, puisque le tiroir le dit, sauf « annulé » et « reporté » */
    dateEnTete = (d) => {
      let m = DATE_ETAT.exec(d);
      if (!m || (!m[2] && !m[4])) return d;
      let e = etatDit(d),
        suite = d.slice(m[0].length).trim();
      return suite ? [m[1], m[2], m[3]].filter(Boolean).join("-") + " " + suite + (e && e.q === "annule" ? " (annulé)" : e && e.q === "reporte" ? " (reporté)" : "") : d;
    },
    nomPropre = (d) =>
      dateEnTete(d)
        .replace(/^(s?data\d+|x{2,})[-_\s]+(?=\S)/i, "")
        .replace(/^0\d\s+(?=[^\s\d\-_.)])/, "")
        .replace(/^\s*\d{1,3}\s*[._\-)]\s*(?!\d)/, "")
        .replace(/^(bis|ter|quater|quinquies)[_\s-]+(?=\S)/i, "")
        .replace(/^[A-Z]\d{2}[_\s-]+(?=\S)/, "")
        .replace(/[\s_-]*donn[ée]es[\s_-]*d[ée]plac[ée]es.*$/i, "")
        .replace(/_/g, " ")
        .replace(/\s+/g, " ")
        .trim() || d,
    nomUtile = (d) => decouperDossier(d.replace(/^(s?data\d+|x{2,})[-_\s]+(?=\S)/i, "")).nom.replace(/^(bis|ter|quater|quinquies)[_\s-]+(?=\S)/i, "").replace(/^[A-Z]\d{2}[_\s-]+(?=\S)/, "").replace(/[\s_-]*donn[ée]es[\s_-]*d[ée]plac[ée]es.*$/i, ""),
    INTERDITS = /[\\\/:*?"<>|\u0000-\u001f]/,
    PLUS_DE_TROIS_ANS = 3,
    CHEMIN_LONG = 180,
    /* une couche cartographique tient en plusieurs fichiers de même nom : ils ne se séparent pas */
    COUCHE = /^(shp|gpkg|geojson|kml|kmz|gpx|tab|mif|gdb)$/,
    MORCEAU = /^(shp|shx|dbf|prj|cpg|sbn|sbx|qix|qpj|qmd|tab|map|id|dat|ind|mif|mid|gpkg|geojson|kml|kmz|gpx|gdb|xml)$/,
    /* les aides et les conventions suivent la politique qu'elles servent : dans une direction de mission, elles y restent */
    SUIT_LA_MISSION = /^(033|023)$/;

  var racineDuMot = (m) => (m.length > 3 ? m.replace(/[sx]$/, "") : m),
    formeDe = (t) => plierMot(String(t)).split(" ").filter(Boolean).map(racineDuMot),
    sansDouble = (m) => (m.length > 5 ? m.replace(/([a-z])\1/g, "$1") : m),
    PETITS_MOTS = /^(de|du|des|d|l|la|le|les|et|au|aux)$/,
    /* « arrêtés circulation », « arrêté de circulation » : les petits mots ne comptent pas */
    pourLePlan = (t) => {
      let f = formeDe(t).map(sansDouble),
        g = f.filter((m) => !PETITS_MOTS.test(m));
      return g.length ? g : f;
    },
    cleDuPlan = (t) => pourLePlan(t).join(" ");

  /* ---------- lire le plan (tableau de six colonnes) ---------- */
  class PlanInvalide extends Error {}
  function lirePlan(lignes, origine3 = "Plan proposé, à valider") {
    let i2 = lignes.findIndex((l) => plierMot(l[0] || "") === "code" && plierMot(l[1] || "") === "nom");
    if (i2 < 0 || i2 > 5) throw new PlanInvalide("La première ligne doit porter les titres « Code » et « Nom ».");
    let domaines = [],
      par = new Map(),
      index = new Map(),
      brut = [];
    lignes.slice(i2 + 1).forEach((l, k) => {
      let no = " (ligne " + (k + i2 + 2) + ")",
        c = String(l[0] ?? "").trim(),
        nom = propre(l[1] ?? "");
      if (!c && !nom) return;
      if (!/^\d{1,3}$/.test(c)) throw new PlanInvalide("Code « " + c + " » : deux chiffres pour un grand dossier, trois pour un sous-dossier" + no + ".");
      if (!nom || nom.length > 60 || INTERDITS.test(nom) || /[. ]$/.test(nom))
        throw new PlanInvalide("Nom « " + nom + " » : 60 caractères au plus, sans \\ / : * ? \" < > | ni point final" + no + ".");
      brut.push([c, nom, propre(l[2] ?? ""), propre(l[3] ?? ""), propre(l[4] ?? ""), propre(l[5] ?? ""), /^(oui|o|x|1)$/i.test(String(l[6] ?? "").trim()) ? "oui" : "", propre(l[7] ?? ""), propre(l[8] ?? "").toUpperCase()]);
    });
    /* Excel retire les zéros de tête (01 → 1, 011 → 11, 001 → 1) : on les remet d'après l'ordre des lignes */
    if (!brut.some((l) => l[0].length > 1 && l[0][0] === "0") && brut.some((l) => l[0].length === 1)) {
      let d = "",
        rang = 0;
      for (let l of brut) {
        let c = l[0],
          sousZero = c.length === 1 && d === "00" && Number(c) > rang,
          sousUnite = c.length === 2 && /^0[1-9]$/.test(d) && c[0] === d[1] && Number(c[1]) > rang;
        if (sousZero || sousUnite) ((rang = Number(c.slice(-1))), (l[0] = c.padStart(3, "0")));
        else if (c.length < 3) ((d = l[0] = c.padStart(2, "0")), (rang = 0));
      }
    }
    for (let l of brut) if (l[0].length < 2) throw new PlanInvalide("Code « " + l[0] + " » : deux chiffres pour un grand dossier, trois pour un sous-dossier.");
    if (!lignes[i2].some((t) => plierMot(t || "") === "mots de tous les jours")) throw new PlanInvalide("Il manque la colonne « Mots de tous les jours ». Repartir du plan en Excel donné par l’outil.");
    let politiques = new Map();
    for (let [c, nom, exemples, forts, faibles, courants, reserve, inspire, votees] of brut) {
      for (let q of (votees || "").split(/[ ,]+/)) /^[A-G]\d\d$/.test(q) && politiques.set(q, politiques.has(q) ? politiques.get(q).slice(0, 2) : c);
      if (par.has(c)) throw new PlanInvalide("Le code " + c + " est utilisé deux fois.");
      let x3 = { code: c, nom, exemples, courants, forts, faibles, reserve: reserve === "oui", inspire, politique: votees || "", domaine: c.slice(0, 2) };
      if (c.length === 2) domaines.push({ ...x3, rubriques: [] });
      else {
        let d = domaines.find((y) => y.code === x3.domaine);
        if (!d) throw new PlanInvalide("Le sous-dossier " + c + " n’a pas de grand dossier " + x3.domaine + " au-dessus de lui.");
        ((x3.reserve = x3.reserve || d.reserve), (x3.inspire = x3.inspire || d.inspire), d.rubriques.push(x3));
      }
      par.set(c, c.length === 2 ? domaines[domaines.length - 1] : x3);
    }
    if (domaines.length < 2 || par.size < 6) throw new PlanInvalide("Ce plan est trop court : il faut au moins deux grands dossiers et leurs sous-dossiers.");
    let poser = (texte, code, poids) =>
      texte.split(/[,\n]/).forEach((t) => {
        let f = pourLePlan(t);
        if (!f.length || f.length > 6) return;
        let k = f.join(" ");
        index.has(k) || index.set(k, []);
        index.get(k).push({ code, poids: poids + (f.length > 1 && poids > 1 ? 1 : 0), dit: t.trim() });
      });
    for (let [c, , , forts, faibles] of brut) (poser(forts, c, c.length === 2 ? 1.5 : 3), poser(faibles, c, 1));
    let h = 2166136261;
    for (let l of brut) for (let ch of l.join("|")) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return { origine: origine3, domaines, par, index, brut, politiques, empreinte: (h >>> 0).toString(36).toUpperCase().padStart(7, "0").slice(-6), memo: new Map() };
  }
  var PLAN = null,
    planInitial = null,
    plansLus = new Map(),
    /* deux rangements sont fournis ; une administration peut aussi charger le sien */
    RANGEMENTS = [
      ["commune", "Commune ou intercommunalité"],
      ["departement", "Département"],
    ],
    aDeuxRangements = () => !!($("plan-departement") && $("plan-departement").textContent),
    rangementDit = null,
    /* le choix fait à la main, sinon celui que le dossier laisse deviner */
    rangementChoisi = () => {
      if (!aDeuxRangements()) return "commune";
      rangementDit === null && (rangementDit = memoire.lire("rangement", ""));
      return rangementDit || (S2 && S2.U && S2.U.allume && S2.U.type === "departement" ? "departement" : "commune");
    },
    lePlan = () => {
      if (PLAN && planCharge) return PLAN;
      let on = universAllume(),
        choisi = rangementChoisi(),
        cle = choisi + (on ? "" : ", éteint");
      if (!plansLus.has(cle)) {
        let bloc = $(choisi === "departement" ? "plan-departement" : "plan-commun"),
          l = decouperCsv(bloc.textContent.trim()).lignes;
        plansLus.set(cle, lirePlan(on ? l : eteindrePlan(l), bloc.dataset.origine || void 0));
      }
      return (PLAN = planInitial = plansLus.get(cle));
    },
    nomRubrique = (c) => {
      let r = lePlan().par.get(c);
      return r ? (c.length === 2 ? c + " " : "") + r.nom : c;
    },
    /* « Budget et factures › Factures et recettes » : assez pour s'y retrouver, sans code */
    nomComplet = (c) => (c.length === 2 || !lePlan().par.has(c) ? nomRubrique(c) : lePlan().par.get(c.slice(0, 2)).nom + " › " + nomRubrique(c)),
    nomDossier = (c) => nomRubrique(c).replace(/’/g, "'"),
    cheminRubrique = (c, t) => [nomDossier(c.slice(0, 2)), nomDossier(c)].concat(t === void 0 ? [] : [TIROIRS[t].nom]);

  /* ---------- reconnaître les mots du plan dans un nom ---------- */
  /* des communes dont le nom contient un mot du plan */
  var COMMUNES_A_IGNORER = []; /* à remplir avec les communes du territoire dont le nom contient un mot du plan : « bouzy foret », « chateau renard » */
  function indices(texte, garder = !1) {
    let plan = lePlan();
    if (garder && plan.memo.has(texte)) return plan.memo.get(texte);
    let f = pourLePlan(texte),
      l = [];
    for (let i2 = 0; i2 < f.length; ) {
      let pas = 1;
      for (let n = Math.min(6, f.length - i2); n > 0; n--) {
        let x3 = n > 1 && COMMUNES_A_IGNORER.includes(f.slice(i2, i2 + n).join(" ")) ? [] : plan.index.get(n === 1 ? f[i2] : f.slice(i2, i2 + n).join(" "));
        if (x3) {
          (l.push(...x3), (pas = n));
          break;
        }
      }
      i2 += pas;
    }
    return (garder && plan.memo.set(texte, l), l);
  }

  /* ---------- la mission principale d'un dossier ---------- */
  function missionDe(texte) {
    let s = new Map();
    let sans = plierMot(nomUtile(texte)).replace(/^(direction|service|pole|unite|cellule|dga|miss|mission|bureau)( (de la|de l|des|du|de|d))? /, ""),
      entier2 = sans !== plierMot(nomUtile(texte)) && sans.length > 3 && lePlan().index.has(cleDuPlan(sans));
    for (let x3 of indices(entier2 ? sans : texte, !0)) s.set(x3.code, (s.get(x3.code) || 0) + (entier2 && x3.code.length === 3 ? Math.max(x3.poids, 3) : x3.poids));
    let l = [...s].sort((a, b) => b[1] - a[1]);
    if (!l.length || l[0][1] < 1.5) return "";
    if (/^(direction|delegation|dga)\b/.test(plierMot(texte)) && l[0][1] >= 1.5) return l[0][0].slice(0, 2);
    let act = l.filter((x3) => x3[0].length === 3 && x3[1] >= 3);
    return act.length === 1 || (act.length > 1 && act[0][1] > act[1][1]) ? act[0][0] : act.length ? act[0][0].slice(0, 2) : l[0][0].slice(0, 2);
  }

  /* ---------- quand le nom ne dit rien : les premières lignes du document ----------
     Seul le mot du plan reconnu est gardé, jamais le texte. */
  function motsDuTexte(e, octets) {
    try {
      let nom = e === "odt" ? "content.xml" : "word/document.xml",
        z = unzipSync(octets, { filter: (f) => f.name === nom && f.originalSize < 3e7 })[nom];
      if (!z) return null;
      let xml = strFromU8(z.subarray(0, 4e5)),
        debut = xml.indexOf(e === "odt" ? "<office:text" : "<w:body");
      let texte = xml.slice(Math.max(0, debut)).replace(/<\/(w:p|text:p|text:h)>/g, " . ").replace(/<[^<>]*>/g, "").slice(0, 2500),
        s = new Map();
      for (let x3 of indices(texte)) {
        if (x3.code.length !== 3 || x3.poids < 3) continue;
        let y = s.get(x3.code) || { p: 0, mots: new Map() };
        (y.mots.has(x3.dit) || (y.p += x3.poids), y.mots.set(x3.dit, (y.mots.get(x3.dit) || 0) + 1), s.set(x3.code, y));
      }
      let t = [...s].map(([c, y]) => [c, y.p + Math.min(4, [...y.mots.values()].reduce((a, b) => a + b, 0) - y.mots.size), y]).sort((a, b) => b[1] - a[1]);
      if (!t.length || t[0][1] < 5 || (t[1] && t[0][1] < t[1][1] * 1.5)) return null;
      return { code: t[0][0], dit: [...t[0][2].mots].sort((a, b) => b[1] - a[1])[0][0] };
    } catch {
      return null;
    }
  }

  /* ---------- donner une place à chaque fichier ---------- */
  function ranger(l, { racine = "", direction: dir = "", mission = null, choix: choix2 = {}, tableaux: T2 = null, maintenant = Date.now() } = {}) {
    let plan = lePlan(),
      cette = new Date(maintenant).getFullYear(),
      lus = T2 && new Set(T2.map((t) => t.chemin)),
      plie = (d) => {
        let k = "p:" + d;
        return (plan.memo.has(k) || plan.memo.set(k, plierMot(nomUtile(d))), plan.memo.get(k));
      },
      vague = (d) => dossierVague(d) || (auPlacard(d + "/") && !indices(nomUtile(d), !0).some((x3) => x3.code.length === 3 && x3.poids > 2)),
      chiffres = (d) => /^[\d\s.\-_/]+$/.test(d),
      auto = missionDe(racine) || missionDe(dir),
      M = mission === null ? auto : mission,
      noeuds = { nom: "", chemin: "", fichiers: [], enfants: new Map() },
      horsplan = { n: 0, o: 0 },
      archives = 0,
      avant = { dossiers: 0, premier: 0, profondeur: 0, vagues: 0, vrac: 0, entrees: new Map() };
    for (let f of l) {
      if (f.genre === "logiciel") continue;
      let n = noeuds;
      f.dossiers.forEach((d, k) => {
        n.enfants.has(d) || (n.enfants.set(d, { nom: d, chemin: n.chemin ? n.chemin + "/" + d : d, fichiers: [], enfants: new Map() }), avant.dossiers++, k || avant.premier++, vague(d) && avant.vagues++);
        n = n.enfants.get(d);
      });
      avant.profondeur = Math.max(avant.profondeur, f.dossiers.length);
      f.quoi !== "libre" && (!f.dossiers.length || f.dossiers.some(vague)) && avant.vrac++;
      let e = f.dossiers[0] || "";
      avant.entrees.has(e) || avant.entrees.set(e, { nom: e, n: 0, vague: !e || vague(e) });
      avant.entrees.get(e).n++;
      f.quoi === "libre" ? (horsplan.n++, (horsplan.o += f.o || 0)) : (n.fichiers.push(f), /^(visa|trier|verser)$/.test(f.quoi) && archives++);
    }
    /* « PPI_04_UGE » ne dit rien ; « Chaussée », « SV », « SH », « OH » disent les routes */
    let missionVue = "nom";
    if (mission === null && (!auto || auto < "10")) {
      let voix = new Map(),
        voir = (n, k) => {
          for (let e of n.enfants.values()) {
            if (!vague(e.nom) && !chiffres(e.nom)) {
              let l2 = indices(nomUtile(e.nom), !0),
                tout2 = plan.index.has(cleDuPlan(nomUtile(e.nom)));
              new Set(l2.filter((x3) => x3.code.length === 3 && x3.code < "90" && (tout2 || x3.poids > 2)).map((x3) => x3.code)).forEach((c, _, t) => voix.set(c, (voix.get(c) || 0) + 1 / t.size));
            }
            k < 2 && voir(e, k + 1);
          }
        };
      voir(noeuds, 0);
      let par2 = new Map();
      for (let [c, v] of voix) par2.set(c.slice(0, 2), (par2.get(c.slice(0, 2)) || 0) + v);
      let t = [...par2].filter((x3) => x3[0] >= "10").sort((a, b) => b[1] - a[1]),
        propre2 = auto ? par2.get(auto.slice(0, 2)) || 0 : 0;
      if (t.length && t[0][1] >= 3 && t[0][1] > propre2 * 1.5 && (!t[1] || t[0][1] >= t[1][1] * 2)) {
        let fin3 = [...voix].filter((x3) => x3[0].slice(0, 2) === t[0][0]).sort((a, b) => b[1] - a[1]);
        ((auto = M = fin3[0][1] >= t[0][1] * 0.6 ? fin3[0][0] : t[0][0]), (missionVue = "dossiers"));
      }
    }
    let ajouter3 = (s, code, p, dit, d) => {
        let x3 = s.get(code) || { p: 0, meilleur: 0, dit: "", d: "" };
        ((x3.p += p), p > x3.meilleur && ((x3.meilleur = p), (x3.dit = dit), (x3.d = d)), s.set(code, x3));
      },
      parNom = (s, f, k = 1) => {
        for (let x3 of indices(f.n)) x3.code.length === 3 && ajouter3(s, x3.code, x3.poids * k, x3.dit, "nom");
        let c = f.type && RUBRIQUE_DU_TYPE[f.type.nom];
        c === "153" && !plan.par.has(c) && (c = "242");
        c && plan.par.has(c) && f.type.heritage === void 0 && ajouter3(s, c, 3 * k, f.type.nom, "type");
      },
      parDossiers = (s, noms3, missionIci) => {
        let k = 1;
        for (let i2 = noms3.length - 1; i2 >= 0; i2--) {
          let d = noms3[i2];
          if (chiffres(d) || vague(d) || ORGANIGRAMME.test(plie(d)) || PARTAGE.test(plie(d))) continue;
          /* « Commission D_Agriculture_Tourisme » : c'est la commission, pas ses sujets */
          let trouves = COMMISSION.test(plie(d)) ? indices("commission", !0).map((x3) => ({ ...x3, poids: 6 })) : indices(nomUtile(d), !0),
            entier2 = plan.index.has(cleDuPlan(nomUtile(d)));
          /* un dossier qui s'appelle exactement comme un mot du plan en dit plus qu'un mot perdu dans un nom */
          for (let x3 of trouves) x3.code.length === 3 && ajouter3(s, x3.code, (entier2 && (formeDe(nomUtile(d)).join("").length > 3 || (missionIci && x3.code.slice(0, 2) === missionIci.slice(0, 2))) && (x3.poids > 2 || !missionIci || x3.code.slice(0, 2) === missionIci.slice(0, 2) || (missionIci >= "10" && x3.code < "10")) ? Math.max(x3.poids, 2) : x3.poids) * k, d, "dossier");
          k *= 0.75;
        }
        /* le contexte ne décide pas, il départage */
        if (missionIci) for (let [c, x3] of s) c.slice(0, 2) === missionIci.slice(0, 2) && (x3.p += 0.5);
      },
      conclure = (s, missionIci, contexte) => {
        let m = missionIci && missionIci.length === 3 && plan.par.has(missionIci) ? missionIci : "";
        if (m && Number(m.slice(0, 2)) >= 10)
          for (let c of [...s.keys()])
            if (SUIT_LA_MISSION.test(c)) {
              let x3 = s.get(c);
              (s.delete(c), ajouter3(s, m, Math.min(x3.p, 3), x3.dit, x3.d));
            }
        m && contexte && ajouter3(s, m, 1.5, "", "mission");
        for (let v of ["176", "293"]) if (s.has(v) && [...s].some(([c, x3]) => c !== v && c !== "023" && x3.meilleur > 2)) s.get(v).p = Math.min(s.get(v).p, 2);
        if ([...s].some(([c, x3]) => c >= "10" && c < "90" && !/^(145|176|264|293)$/.test(c) && x3.meilleur > 2)) for (let c of ["033", "023", "145", "264"]) s.has(c) && (s.get(c).p = Math.min(s.get(c).p, 1));
        let t = [...s].sort((a, b) => b[1].p - a[1].p || (a[0] < b[0] ? -1 : 1));
        if (!t.length || t[0][1].p < (contexte ? 1.5 : 1.9)) return null;
        let [code, x3] = t[0],
          second = t[1] ? t[1][1].p : 0;
        let ailleurs2 = missionIci && missionIci >= "10" && code >= "10" && code.slice(0, 2) !== missionIci.slice(0, 2);
        return { code, sur: !ailleurs2 && x3.d !== "mission" && x3.p >= 3 && x3.p >= second * 1.6 ? 2 : 1, d: x3.d, dit: x3.dit };
      },
      lignes = new Map(),
      cibles = new Array(l.length).fill(null),
      pris = new Map(),
      souche = (f) => f.dossiers.join("/") + "/" + f.nom.replace(/\.[^.]*$/, "").toLowerCase(),
      couches = new Set(l.filter((f) => COUCHE.test(f.e)).map(souche)),
      pisteDe = (f, noms3) => {
        for (let t of [f.n, ...[...noms3].reverse().filter((d) => !vague(d) && !ORGANIGRAMME.test(plie(d)))]) {
          let x3 = PARTAGE.test(plierMot(nomUtile(t))) ? null : indices(nomUtile(t)).find((y) => y.code.length === 2);
          if (x3) return x3.code;
        }
        return "";
      },
      tiroirDe = (f, noms3) =>
        MORCEAU.test(f.e) && couches.has(souche(f))
          ? 2
          : tiroirDuDossier(noms3) === 3
            ? 3
          : tiroirDuDossier(noms3) === 0 || deReference(plierMot(f.n).replace(/\btypes? \d+\b/g, "")) || noms3.some((d) => deReference(plie(d).replace(/\btypes? \d+\b/g, "")) || DE_MANDAT.test(plie(d)))
          ? 0
          : tiroirDuDossier(noms3) !== 1 && (cette - f.annee >= PLUS_DE_TROIS_ANS || /^(visa|trier|verser)$/.test(f.quoi))
            ? 3
            : tiroirDuDossier(noms3) === 2 || (TABLEAUX.test(f.e) && (!lus || lus.has(f.c)))
              ? 2
              : 1,
      reste = (noms3, code) => {
        let act = plan.par.get(code),
          dom = plan.par.get(code.slice(0, 2)),
          mots2 = new Set([...formeDe(act.nom), ...formeDe(dom.nom), ...formeDe(dom.forts)]);
        return noms3
          .filter((d, k) => {
            let p = plie(d);
            return chiffres(d) || !(vague(d) || ORGANIGRAMME.test(p) || PARTAGE.test(p) || SANS_SENS.test(p) || classements.has(noms3.slice(0, k + 1).join("/")) || formeDe(p).every((m) => VIDES.has(m) || mots2.has(m)));
          })
          .map((d) => (chiffres(d) ? d : nomPropre(d)))
          .filter((d, k, l2) => !k || plierMot(d) !== plierMot(l2[k - 1]));
      },
      classements = new Set(),
      /* un dossier qui réunit surtout des sujets différents n'est pas lui-même un sujet */
      reunitDesSujets = (n) => {
        let e = [...n.enfants.keys()].filter((d) => !vague(d)),
          k = e.filter((d) => indices(nomUtile(d), !0).some((x3) => x3.code.length === 3 && x3.code >= "10" && x3.code < "90" && x3.poids > 2)).length;
        return k > 1 && k * 2 > e.length;
      },
      sujetDe = (n, dessus) => {
        let p = plie(n.nom);
        if (chiffres(n.nom) || vague(n.nom) || ORGANIGRAMME.test(p) || PARTAGE.test(p) || SANS_SENS.test(p) || COMMISSION.test(p)) return dessus;
        if (reunitDesSujets(n)) return (classements.add(n.chemin), dessus);
        let l2 = indices(nomUtile(n.nom), !0),
          entier2 = plan.index.has(cleDuPlan(nomUtile(n.nom))) && formeDe(nomUtile(n.nom)).join("").length > 3;
        if (l2.some((x3) => (DE_GESTION.test(x3.code) || (M && M < "10" && x3.code.length === 3 && x3.code.slice(0, 2) === M.slice(0, 2))) && x3.poids > 2)) return dessus;
        let poids2 = new Map();
        for (let x3 of l2) x3.code.length === 3 && (x3.code >= "10" || /^06/.test(x3.code)) && x3.code < "90" && (entier2 || x3.poids > 2) && poids2.set(x3.code, (poids2.get(x3.code) || 0) + x3.poids);
        let t = [...poids2].sort((a, b) => b[1] - a[1]);
        let appui = new Map();
        for (let x3 of l2) x3.code.length === 3 && x3.code < "10" && x3.poids > 2 && appui.set(x3.code, (appui.get(x3.code) || 0) + x3.poids);
        if (!t.length || (t[1] && t[1][1] === t[0][1]) || Math.max(0, ...appui.values()) > t[0][1]) return dessus;
        return !dessus || (entier2 && t[0][0].slice(0, 2) === dessus.code.slice(0, 2)) ? { code: t[0][0], dit: n.nom, niveau: n.chemin.split("/").length } : dessus;
      },
      /* dans un sujet, seules les pièces de gestion partent ailleurs */
      dansLeSujet = (sujet, R, s, noms3) => {
        if (!sujet) {
          let pres = noms3[noms3.length - 1],
            dit = pres && !vague(pres) && !ORGANIGRAMME.test(plie(pres)) ? indices(nomUtile(pres), !0).filter((x3) => x3.code.length === 3 && x3.poids > 2) : [];
          return R && !DE_GESTION.test(R.code) && R.d !== "nom" && dit.length && dit.every((x3) => x3.code === dit[0].code) && DE_GESTION.test(dit[0].code) ? { code: dit[0].code, sur: 2, d: "dossier", dit: pres } : R;
        }
        let g = [...s].filter((x3) => DE_GESTION.test(x3[0]) && x3[1].meilleur > 2).sort((a, b) => b[1].p - a[1].p)[0];
        return g ? { code: g[0], sur: 2, d: g[1].d, dit: g[1].dit } : { code: sujet.code, sur: 2, d: "dossier", dit: sujet.dit };
      },
      tiroirDuDossier = (noms3) => {
        let l2 = noms3.map((d) => plie(d)),
          e = noms3.map(etatDit).filter(Boolean).pop();
        /* « validé » et la date est passée depuis un an : le projet est fait */
        if (e) return /annule|fini/.test(e.q) || (e.q === "valide" && (cette - e.an) * 12 + new Date(maintenant).getMonth() + 1 - e.mois >= 12) ? 3 : 1;
        return l2.some((q) => DIT_TERMINE.test(q)) ? 3 : l2.some((q) => DIT_REGLES.test(q)) ? 0 : l2.some((q) => DIT_TABLEAUX.test(q)) ? 2 : -1;
      },
      noter = (cle, origine3, noms3, R, tir, f) => {
        /* une suite d'années se décide d'un seul geste */
        let an = /^((?:.*\/)?[^|]*?)\/((?:19|20)\d\d)(\|.*)?$/.exec(cle),
          annee = an ? an[2] : "";
        if (an) ((cle = an[1] + (an[3] || "")), (origine3 = origine3.replace(/\/(19|20)\d\d$/, "")));
        let voulu = choix2[cle],
          code = voulu && plan.par.has(voulu) && voulu.length === 3 ? voulu : R ? R.code : "",
          /* rien de neuf depuis trois ans et aucune place reconnue : inutile d'en décider, le fichier ne bouge pas */
          dort = !code && tir === 3,
          k = cle + "|" + code + "|" + (code || dort ? tir : "");
        lignes.has(k) ||
          lignes.set(k, {
            cle,
            origine: origine3,
            code,
            tiroir: code || dort ? tir : null,
            sur: voulu && code === voulu ? 3 : R ? R.sur : 0,
            piste: code ? "" : pisteDe(f, noms3),
            d: R ? R.d : "",
            dit: R ? R.dit : "",
            reste: code ? reste(annee ? noms3.slice(0, -1) : noms3, code) : [],
            annees: new Set(),
            n: 0,
            o: 0,
            fichiers: [],
          });
        let x3 = lignes.get(k);
        (x3.n++, (x3.o += f.o || 0), x3.fichiers.push(f.i), annee && x3.annees.add(annee));
        if (!code) return;
        let base2 = [...cheminRubrique(code, tir), ...reste(noms3, code)],
          c = [...base2, f.nom].join("/"),
          cle2 = c.toLowerCase();
        if (pris.has(cle2)) {
          /* même nom au même endroit : le dossier d'origine sert de sous-dossier, rien n'est écrasé */
          let d = nomPropre(noms3[noms3.length - 1] || "À la racine"),
            n = 1;
          do ((c = [...base2, d + (n > 1 ? " " + n : ""), f.nom].join("/")), (cle2 = c.toLowerCase()), n++);
          while (pris.has(cle2));
        }
        (pris.set(cle2, f.i), (cibles[f.i] = c));
      };
    let tousLes = (n, sortie = []) => {
      sortie.push(...n.fichiers.map((f) => f));
      for (let e of n.enfants.values()) tousLes(e, sortie);
      return sortie;
    };
    /* un dossier d'affaire se range en entier : on ne sépare jamais ses pièces.
       « Fête du sport » est une affaire ; « Factures » ou « Marchés » en contiennent ; un très gros dossier se regarde de l'intérieur. */
    /* « Éco », « École », « Com » : un seul mot, et des fichiers qui parlent chacun d'un sous-dossier différent du même grand dossier.
       C'est un domaine, pas une affaire : chaque fichier va à sa place. */
    let nommeUnDomaine = (n) => {
      let vus = new Map(),
        total = 0;
      for (let f of n.fichiers.slice(0, 200)) {
        let c = new Set(indices(f.n).filter((x3) => x3.code.length === 3 && x3.code < "90" && x3.poids > 2).map((x3) => x3.code));
        if (c.size !== 1) continue;
        let [k] = c;
        (total++, vus.has(k.slice(0, 2)) || vus.set(k.slice(0, 2), new Set()), vus.get(k.slice(0, 2)).add(k));
      }
      return total > 2 && [...vus.values()].some((x3) => x3.size > 1);
    };
    let affaire = (n) => {
      let p = plie(n.nom),
        f = formeDe(p);
      if (chiffres(n.nom) || vague(n.nom) || ORGANIGRAMME.test(p) || PARTAGE.test(p) || SANS_SENS.test(p) || !f.length) return !1;
      /* beaucoup de sous-dossiers, ou des sous-dossiers de politiques différentes : c'est un classement, pas une affaire */
      let politiques = [...n.enfants.keys()].filter((d) => !vague(d) && indices(nomUtile(d), !0).some((x3) => x3.code.length === 3 && x3.code >= "10" && x3.code < "90" && x3.poids > 2)).length;
      if (n.enfants.size >= 8 || (politiques > 1 && politiques * 2 > n.enfants.size)) return !1;
      if (f.length === 1 && nommeUnDomaine(n)) return !1;
      if (plan.index.has(cleDuPlan(p))) return f.length > 1 && !n.enfants.size && n.fichiers.length <= 40 && !typeDe(p);
      return !(n.enfants.size && tousLes(n).length > 150);
    };
    let visiter = (n, missionIci, dessus = null, ouvert = null) => {
      let noms3 = n.chemin ? n.chemin.split("/") : [];
      if (n.nom) {
        let p = plie(n.nom);
        /* un dossier de direction, ou un premier niveau parlant quand la mission n'est pas connue, change le contexte */
        if (ORGANIGRAMME.test(p) || (!M && noms3.length === 1 && !affaire(n))) missionIci = missionDe(n.nom) || missionIci;
        missionIci = politiqueDuNom(n.nom) || missionIci;
        dessus = sujetDe(n, dessus);
        if (dessus && n.enfants.size > 1 && /^(pilotage|projets?|gestion|administratif)$/.test(p)) classements.add(n.chemin);
        if (affaire(n)) {
          let tous = tousLes(n);
          if (!tous.length) return;
          let s = new Map(),
            avis = new Map(),
            avecAvis = 0;
          for (let f of tous.slice(0, 400)) {
            let y = new Map();
            (parNom(y, f), f.dossiers.length > noms3.length && parDossiers(y, f.dossiers.slice(noms3.length), ""));
            f.mots && !y.size && ajouter3(y, f.mots.code, 3, f.mots.dit, "contenu");
            let t = [...y].sort((a, b) => b[1].p - a[1].p)[0];
            t && t[1].p >= 2 && (avecAvis++, avis.set(t[0], (avis.get(t[0]) || 0) + 1));
          }
          let forts = [...avis].filter((x3) => x3[1] >= avecAvis * 0.25 && x3[1] > 3);
          if (!(n.enfants.size && tous.length > 20 && new Set(forts.map((x3) => x3[0].slice(0, 2))).size > 1)) {
            parDossiers(s, noms3, missionIci);
            for (let [c, k] of avis) {
              let part = k / Math.min(400, tous.length);
              part >= 0.2 && ajouter3(s, c, 3 * part, "", "pieces");
            }
            let R = dansLeSujet(dessus, conclure(s, missionIci, !0), s, noms3),
              clos = tous.every((f) => cette - f.annee >= PLUS_DE_TROIS_ANS || /^(visa|trier|verser)$/.test(f.quoi)),
              dit2 = tiroirDuDossier(noms3),
              tir = dit2 === 3 ? 3 : dit2 === 0 || deReference(plie(n.nom).replace(/\btypes? \d+\b/g, "")) || DE_MANDAT.test(plie(n.nom)) ? 0 : dit2 === 1 ? 1 : clos ? 3 : dit2 === 2 ? 2 : 1;
            /* un dossier sans sujet commun, dont les pièces parlent de plusieurs choses, n'est pas une affaire : on le range pièce par pièce */
            if (R || choix2[n.chemin] || avis.size < (n.enfants.size ? 1 : 2) || avecAvis < Math.max(3, tous.length * (n.enfants.size && avis.size < 2 ? 0.6 : 0.3))) {
              /* « validé » peut vouloir dire décidé, ou fait : à relire */
              if (R && tir === 3 && noms3.some((d) => (etatDit(d) || {}).q === "valide")) R = { ...R, sur: 1 };
              for (let f of tous) !R && ouvert && !choix2[n.chemin] ? noter(ouvert + "|reste", ouvert, f.dossiers, null, tir, f) : noter(n.chemin, n.chemin, f.dossiers, R, tir, f);
              return;
            }
          }
          ouvert = ouvert || n.chemin;
        }
      }
      for (let f of n.fichiers) {
        let s = new Map(),
          mauvais = !noms3.length || noms3.every(vague) || vague(noms3[noms3.length - 1]);
        (parNom(s, f, 1.1), parDossiers(s, noms3, missionIci));
        /* un dossier « Finances » dans un service des sports : la mission ne répond pas à sa place */
        let ailleurs = missionIci && noms3.some((d) => indices(decouperDossier(d).nom, !0).some((x3) => x3.code.length === 2 && x3.code !== missionIci.slice(0, 2)));
        let R = dansLeSujet(dessus, conclure(s, missionIci, !mauvais && !ailleurs), s, noms3),
          pres = noms3[noms3.length - 1],
          dit3 = !dessus && pres && !vague(pres) && !chiffres(pres) ? indices(nomUtile(pres), !0) : [];
        if (R && R.d !== "nom" && R.d !== "type" && dit3.length && dit3.every((x3) => x3.code.length === 2) && !dit3.some((x3) => x3.code === R.code.slice(0, 2))) R = null;
        /* en dernier recours, le début du texte : toujours « à relire » */
        if ((!R || R.d === "mission") && f.mots && plan.par.has(f.mots.code)) R = { code: f.mots.code, sur: 1, d: "contenu", dit: f.mots.dit };
        !R && ouvert ? noter(ouvert + "|reste", ouvert, noms3, null, tiroirDe(f, noms3), f) : noter((n.chemin || ".") + "|" + (R ? R.code : pisteDe(f, noms3)), n.chemin, noms3, R, tiroirDe(f, noms3), f);
      }
      for (let e of n.enfants.values()) visiter(e, missionIci, dessus, ouvert);
    };
    visiter(noeuds, M);
    /* le même nom de dossier dans deux équipes : le même sujet, tenu deux fois */
    let sujets = new Map(),
      chercherSujets = (n, haut) => {
        let compte = n.fichiers.length;
        for (let e of n.enfants.values()) compte += chercherSujets(e, haut || e.nom);
        let p = n.nom && plie(n.nom),
          f = p ? formeDe(p).filter((m) => !VIDES.has(m)) : [];
        if (compte && f.length && f.join("").length > 5 && n.chemin.split("/").length < 6 && !chiffres(n.nom) && !vague(n.nom) && (!ORGANIGRAMME.test(p) || f.length > 2) && !PARTAGE.test(p) && !SANS_SENS.test(p) && !COMPARTIMENT.test(p) && !TERRITOIRE.test(p) && !typeDe(p)) {
          let k = f.sort().join(" ");
          (sujets.has(k) || sujets.set(k, []), sujets.get(k).push({ nom: nomUtile(n.nom).replace(/_/g, " ").trim(), chemin: n.chemin, haut, n: compte }));
        }
        if (compte && p && TERRITOIRE.test(p)) {
          let k = formeDe(p).filter((m) => !VIDES.has(m) && !/^(cc|ca|cu|communaute|commune|agglomeration|urbaine)$/.test(m)).sort().join(" ");
          k && (terres.has(k) || terres.set(k, []), terres.get(k).push({ nom: nomPropre(n.nom), chemin: n.chemin, n: compte }));
        }
        return compte;
      },
      terres = new Map(),
      proteger = [],
      chercherAProteger = (n) => {
        for (let e of n.enfants.values()) A_PROTEGER.test(plie(e.nom)) ? proteger.push({ chemin: e.chemin, n: tousLes(e).length, infraction: /\b(contravention|infraction|amende(?!s? de police))/.test(plie(e.nom)), lieux: /\b(video(protection|surveillance)|intrusion|radicalisation)/.test(plie(e.nom)) }) : chercherAProteger(e);
      };
    chercherAProteger(noeuds);
    chercherSujets(noeuds, "");
    /* un territoire revient dans chaque sujet, c'est normal ; il doit s'écrire partout pareil */
    let territoires = [...terres.values()].filter((x3) => x3.length > 1).map((x3) => ({ nom: x3[0].nom, ou: x3, noms: [...new Set(x3.map((y) => y.nom))] })).sort((a, b) => b.noms.length - a.noms.length || (a.nom < b.nom ? -1 : 1));
    let doubles = [...sujets.values()].filter((x3) => new Set(x3.map((y) => y.haut)).size > 1).map((x3) => ({ nom: x3[0].nom, ou: x3, n: x3.reduce((a, b) => a + b.n, 0) })).sort((a, b) => b.n - a.n);
    let tout = [...lignes.values()].sort((a, b) => b.n - a.n || (a.origine < b.origine ? -1 : 1)),
      decider2 = tout.filter((x3) => !x3.code && x3.tiroir !== 3),
      endormis = tout.filter((x3) => !x3.code && x3.tiroir === 3),
      places = tout.filter((x3) => x3.code),
      somme = (x3, k) => x3.reduce((s, y) => s + y[k], 0),
      rubriques = new Map();
    for (let x3 of places) {
      rubriques.has(x3.code) || rubriques.set(x3.code, { code: x3.code, n: 0, o: 0, t: [0, 0, 0, 0], lignes: [] });
      let r = rubriques.get(x3.code);
      ((r.n += x3.n), (r.o += x3.o), (r.t[x3.tiroir] += x3.n), r.lignes.push(x3));
    }
    let cree = new Set(),
      profondeur = 0,
      longs = 0;
    for (let c of cibles)
      if (c) {
        let p = c.split("/").slice(0, -1);
        ((profondeur = Math.max(profondeur, p.length)), c.length > CHEMIN_LONG && longs++);
        for (let k = 1; k <= p.length; k++) cree.add(p.slice(0, k).join("/"));
      }
    /* le chantier utile : ce qui sert encore. Le reste ne bouge pas. */
    let vivants = places.filter((x3) => x3.tiroir !== 3),
      finis = [...places.filter((x3) => x3.tiroir === 3), ...endormis],
      n = somme(places, "n"),
      nd = somme(decider2, "n");
    return {
      mission: M,
      auto,
      missionVue,
      plan: plan.empreinte,
      rubriques: [...rubriques.values()].sort((a, b) => (a.code < b.code ? -1 : 1)),
      decider: decider2,
      cibles,
      places: { n, o: somme(places, "o") },
      adecider: { n: nd, o: somme(decider2, "o") },
      horsplan,
      archives,
      maintenant: { gestes: vivants.length, n: somme(vivants, "n"), o: somme(vivants, "o") },
      finis: { n: somme(finis, "n"), o: somme(finis, "o") },
      endormis,
      doubles,
      proteger: proteger.filter((x3) => x3.n),
      territoires,
      sansplace: somme(endormis, "n"),
      part: n + nd + somme(endormis, "n") ? Math.floor((100 * n) / (n + nd + somme(endormis, "n"))) : null,
      surs: somme(places.filter((x3) => x3.sur > 1), "n"),
      avant,
      apres: { dossiers: cree.size, profondeur, domaines: new Set(places.map((x3) => x3.code.slice(0, 2))).size, rubriques: rubriques.size },
      longs,
    };
  }
  /* ce qui part dans la fiche : des codes et des comptages, plus les choix faits à la main */
  var resumerPlan = (P2, choix2) => ({
      plan: P2.plan,
      mission: P2.mission,
      rubriques: P2.rubriques.map((r) => [r.code, r.n, r.o, ...r.t]),
      adecider: P2.adecider.n,
      horsplan: P2.horsplan.n,
      maintenant: [P2.maintenant.gestes, P2.maintenant.n],
      choix: Object.entries(choix2).slice(0, 2e3),
    }),
    raisonDuRang = (x3) =>
      x3.sur === 3
        ? "Choisi à la main"
        : {
            nom: "D’après le nom : « " + x3.dit + " »",
            type: "D’après le type de document : " + x3.dit.toLowerCase(),
            dossier: "D’après le dossier « " + x3.dit + " »",
            pieces: "D’après les pièces du dossier",
            contenu: "D’après le début du texte : « " + x3.dit + " »",
            mission: "D’après la mission principale",
          }[x3.d] || (x3.piste ? "Sans doute dans « " + nomRubrique(x3.piste) + " », sous-dossier à préciser" : /\|reste$/.test(x3.cle) ? "Le reste de ce dossier : aucun mot reconnu" : "Aucun mot reconnu"),
    ASSURANCE = ["À décider", "Probable", "Sûr", "Choisi"];

  /* ---------- les fichiers à emporter ---------- */
  function correspondanceCsv(l, P2, racine) {
    let par = new Map();
    for (let r of [...P2.rubriques.flatMap((x3) => x3.lignes), ...P2.decider, ...P2.endormis]) for (let i2 of r.fichiers) par.set(i2, r);
    return csv([
      ["Emplacement actuel", "Fichier", "Faut-il le déplacer ?", "Place proposée", "Grand dossier", "Sous-dossier", "Tiroir", "D’après", "Assurance", "Attention", "Longueur de l’emplacement"],
      ...l.filter((f) => f.genre !== "logiciel").map((f) => {
        let r = par.get(f.i),
          c = P2.cibles[f.i],
          avant = {
            libre: f.raison || "",
            visa: "Durée écoulée : visa des Archives d’abord",
            trier: "Durée écoulée : tri avec les Archives d’abord",
            verser: "Durée écoulée : à proposer aux Archives d’abord",
          }[f.quoi];
        return [
          [racine, ...f.dossiers].join("\\"),
          f.nom,
          f.quoi === "libre" ? "Non, à supprimer d’abord" : !r ? "À décider" : r.tiroir === 3 ? "Non, terminé : il reste où il est" : !r.code ? "À décider" : "Oui",
          c ? c.split("/").slice(0, -1).join("\\") : "",
          r && r.code ? nomRubrique(r.code.slice(0, 2)) : "",
          r && r.code ? nomRubrique(r.code) : "",
          r && r.code ? TIROIRS[r.tiroir].nom : "",
          r ? raisonDuRang(r) : "",
          r ? ASSURANCE[r.sur] : "Hors plan",
          avant || (f.sensible ? "Pièce personnelle d’après son nom : vérifier les droits" : ""),
          c ? c.length : "",
        ];
      }),
    ]);
  }
  var planCsv = () => csv([ENTETE_PLAN, ...lePlan().brut]);
  function noticeRubrique(c) {
    let r = lePlan().par.get(c);
    return (
      "\uFEFF" +
      [
        nomRubrique(c).toUpperCase(),
        "",
        "On y met : " + r.exemples + ".",
        r.reserve ? "Accès réservé : données de personnes." : "",
        "",
        ...TIROIRS.map((t) => t.nom + " : " + t.sert.charAt(0).toLowerCase() + t.sert.slice(1) + "."),
        "",
        "Un seul exemplaire. Un nom clair : la date, puis le sujet. Pas de dossier « Divers ».",
        "Plan " + lePlan().empreinte + ", " + lePlan().origine.toLowerCase() + ".",
      ]
        .filter((t, i2, a) => t || a[i2 - 1])
        .join("\r\n")
    );
  }
  function dossiersVides(codes) {
    let z = {},
      vide = new Uint8Array(0),
      racine3 = "Rangement/";
    for (let c of codes) {
      let b = racine3 + cheminRubrique(c).join("/") + "/";
      z[b + "_A LIRE.txt"] = strToU8(noticeRubrique(c));
      for (let t of TIROIRS) z[b + t.nom + "/"] = vide;
    }
    return zipSync(z, { level: 6 });
  }
  var toutesLesRubriques = () => lePlan().domaines.flatMap((d) => d.rubriques.map((r) => r.code));

  /* l'outil refait avec le plan validé : une personne le fabrique, tout le monde reçoit le même */
  function outilAvecPlan(nom, agents = null) {
    let net = (t) => String(t).replace(/[&"<>]/g, " ").trim(),
      ordre = [...document.querySelectorAll("script[id],template[id]")],
      bloc = (e) => {
        if (e.id === "plan-departement") return ""; /* l'outil refait ne garde que le plan choisi */
        if (e.tagName === "TEMPLATE") return '<template id="' + e.id + '">' + e.innerHTML + "</template>";
        let plan = e.id === "plan-commun",
          a = [...e.attributes]
            .filter((x3) => !(plan && x3.name.startsWith("data-")))
            .map((x3) => " " + x3.name + '="' + x3.value.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '"')
            .join("");
        return plan
          ? "<script" +
            a +
            ' data-origine="' +
            net(nom) +
            '"' +
            (agents ? ' data-mode="agents" data-service="' + net(agents.service) + '" data-missions="' + agents.missions.join(",") + '"' : "") +
            ">" + planCsv().replace(/^\uFEFF/, "").replace(/<\//g, "< /") + "</script>"
          : "<script" + a + ">" + (agents && /^donnees-exemple/.test(e.id) ? "" : e.textContent) + "</script>";
      };
    return (
      '<!DOCTYPE html>\n<html lang="fr">\n<head>\n' +
      (agents ? $("tete").textContent.replace(/<title>[^<]*</, "<title>Où ranger ?<") : $("tete").textContent) +
      [...document.querySelectorAll("style[id]")].map((s) => '\n<style id="' + s.id + '">' + s.textContent + "</style>").join("") +
      '\n</head>\n<body>\n<div id="appli"></div>\n' +
      ordre.map(bloc).join("\n") +
      "\n</body>\n</html>\n"
    );
  }

  /* ---------- les documents Word ---------- */
  var PRINCIPES = [
      ["Une dizaine de dossiers par agent", "Neuf dossiers communs à tous les services, et ceux de la mission, un ou deux."],
      ["Des mots de tous les jours", "Ni sigle, ni code, ni nom de direction."],
      ["Les quatre mêmes tiroirs partout", "Règles et modèles, En cours, Tableaux de suivi, Terminé."],
      ["On ne déménage pas tout", "Seul ce qui sert encore change de place. Le reste attend, en lecture seule."],
    ],
    SOURCES_PLAN = [
      "Classer par activités et non par organigramme, peu de niveaux, pas de « Divers » : fiches des Archives départementales de la Drôme (2021) et de Vaucluse (2026).",
      "Une seule version de référence : code de l’environnement, article L127-1 (INSPIRE), étendu ici à toutes les données.",
      "Élimination interdite sans visa : code du patrimoine, article R212-14.",
    ],
    tableTiroirs = (larg) =>
      tableau(
        [
          ["Tiroir", larg[0]],
          ["On y met", larg[1]],
          [voletIA() ? "Et une IA ?" : "On garde", larg[2]],
        ],
        TIROIRS.map((t) => [t.nom, t.sert, voletIA() ? t.ia : t.garde]),
      );
  function planProposeWord({ racine, P: P2, candidates: cand = [], liens: liens2 = 0, version, maintenant = Date.now() }) {
    let A = P2.avant,
      M2 = P2.maintenant,
      vivants = P2.rubriques.filter((r) => r.n > r.t[3]);
    return word(
      [
        titre("Où tout ranger : " + racine),
        para([{ t: pl3(M2.gestes, "déplacement", "déplacements") + ", " + pl3(M2.n, "fichier", "fichiers") + ". ", gras: !0 }, P2.finis.n ? pl3(P2.finis.n, "autre fichier est terminé et reste", "autres fichiers sont terminés et restent") + " à sa place.".replace("à sa place", P2.finis.n > 1 ? "à leur place" : "à sa place") : ""]),
        inter("En trois étapes"),
        tableau(
          [
            ["Quand", 1900],
            ["Quoi", 4900],
            ["Combien", 2940],
          ],
          [
            ["1. Tout de suite", "Créer les dossiers vides et afficher le mémo. Les nouveaux documents vont au bon endroit.", pl3(vivants.length, "sous-dossier", "sous-dossiers")],
            ["2. Ensuite", "Supprimer ce qui est en trop, puis déplacer ce qui sert encore, un dossier à la fois.", pl3(M2.gestes, "déplacement", "déplacements") + "\n" + pl3(P2.horsplan.n, "fichier en trop", "fichiers en trop")],
            ["3. Sans se presser", "L’ancien dossier passe en lecture seule. Les Archives disent quand trier ou supprimer.", pl3(P2.finis.n, "fichier", "fichiers") + "\nRien à déplacer"],
          ],
        ),
        inter("Ce qu’il faut déplacer"),
        tableau(
          [
            ["Aujourd’hui", 3700],
            ["Fichiers", 1040, "droite"],
            ["Demain", 5e3],
          ],
          vivants.flatMap((r) => r.lignes.filter((x3) => x3.tiroir !== 3).map((x3) => [x3.origine || "À la racine", nb2(x3.n), nomComplet(r.code) + "\n" + [TIROIRS[x3.tiroir].nom, ...x3.reste].join(" › ") + (x3.sur === 1 ? "   (à relire)" : "")])),
        ),
        ...(P2.decider.length
          ? [
              inter("À décider ensemble"),
              tableau(
                [
                  ["Aujourd’hui", 3700],
                  ["Fichiers", 1040, "droite"],
                  ["Demain", 5e3],
                ],
                P2.decider.slice(0, 25).map((x3) => [x3.origine || "À la racine", nb2(x3.n), x3.piste ? nomRubrique(x3.piste) + " ?" : ""]),
              ),
            ]
          : []),
        ...(P2.doubles.length
          ? [
              inter("Le même sujet, à plusieurs endroits"),
              para("Choisir le dossier qui continue, puis réunir."),
              tableau(
                [
                  ["Sujet", 3e3],
                  ["Aujourd’hui", 6740],
                ],
                P2.doubles.slice(0, 20).map((x3) => [x3.nom, x3.ou.map((y) => y.chemin + " (" + pl3(y.n, "fichier", "fichiers") + ")").join("\n")]),
              ),
            ]
          : []),
        ...(P2.territoires.length
          ? [
              inter("Le même territoire, dans plusieurs sujets"),
              para("Le sujet d’abord, le territoire ensuite. Choisir une seule écriture."),
              tableau(
                [
                  ["Écritures d’aujourd’hui", 7300],
                  ["Endroits", 2440, "droite"],
                ],
                P2.territoires.slice(0, 40).map((x3) => [x3.noms.join("\n"), nb2(x3.ou.length)]),
              ),
            ]
          : []),
        inter("Dans chaque sous-dossier, les mêmes quatre tiroirs"),
        tableTiroirs([2200, 4600, 2940]),
        ...(cand.length
          ? [
              inter("Des listes qui pourraient faire foi"),
              para("D’autres directions en ont besoin. Une seule liste fait foi, sur décision."),
              tableau([["Liste", 4700], ["Lignes", 1040, "droite"], ["Place si elle fait foi", 4e3]], cand.map((x3) => [x3.nom, nb2(x3.lignes), nomRubrique(x3.code)])),
            ]
          : []),
        inter("Avant de déplacer"),
        ...[
          ...(P2.proteger.length ? ["Vérifier qui peut ouvrir ces dossiers : " + P2.proteger.slice(0, 20).map((x3) => x3.chemin).join(" ; ") + "."] : []),
          "Faire une sauvegarde.",
          "Vérifier les liens : un déplacement casse les liens entre tableaux et les raccourcis." + (liens2 ? " " + pl3(liens2, "tableau dépend", "tableaux dépendent") + " d’un autre." : ""),
          "Régler les droits avec la DSI, surtout pour les dossiers à accès réservé.",
        ].map(puce),
        inter("Accord"),
        tableau(
          [
            ["Qui", 3400],
            ["Avis et date", 6340],
          ],
          ["La direction", "Les Archives départementales", "La DSI", "Le délégué à la protection des données"].map((q) => [q, "\n"]),
        ),
        inter("Sources et limites"),
        ...SOURCES_PLAN.map(puce),
        puce("Les places sont proposées par des mots et des règles. Celles marquées « à relire » reposent sur un seul indice. « Terminé » : aucun changement depuis trois ans."),
        puce("Plan " + lePlan().empreinte + " : " + lePlan().origine.toLowerCase() + "."),
      ],
      { nom: "Où tout ranger", pied: pied(version, maintenant) },
    );
  }
  /* Le mémo : une page à afficher, avec seulement les dossiers du service */
  function memoWord({ service, domaines, version }) {
    let plan = lePlan();
    return word(
      [
        titre("Où ranger ?" + (service ? "  " + service : "")),
        para([{ t: "Trois questions. ", gras: !0 }, "De quoi ça parle ? Le grand dossier. Plus précisément ? Le sous-dossier. Et c’est quoi ? Le tiroir."]),
        tableau(
          [
            ["Grand dossier", 3300],
            ["Sous-dossiers", 7200],
            ["Par exemple", 4000],
          ],
          plan.domaines
            .filter((d) => domaines.includes(d.code))
            .map((d) => [nomRubrique(d.code), d.rubriques.map((r) => r.nom).join("  ·  "), d.rubriques.map((r) => r.exemples.split(/, ?/)[0]).slice(0, domaines.length > 10 ? 3 : 4).join(", ")]),
        ),
        para(""),
        tableau(
          TIROIRS.map((t) => [t.nom, 3625]),
          [TIROIRS.map((t) => t.sert + ".")],
        ),
        para([{ t: "Deux places possibles ? ", gras: !0 }, "Facture, marché, congés : le dossier commun. Le reste : la mission."]),
        para([{ t: "Un seul exemplaire. ", gras: !0 }, "Un nom clair : la date, puis le sujet. Exemple : 2027-01-15 Compte rendu réunion équipe."]),
      ],
      { paysage: !0, nom: "Où ranger", pied: "Plan " + plan.empreinte + ", " + plan.origine.toLowerCase() + "." },
    );
  }
  function planCommunWord(version) {
    let plan = lePlan();
    return word(
      [
        titre("Le plan de rangement commun"),
        para(jour3(Date.now()) + ". " + plan.origine + ". Repère du plan : " + plan.empreinte + "."),
        inter("L’idée"),
        ...PRINCIPES.map(([t, d]) => puce([{ t: t + ". ", gras: !0 }, d])),
        inter("Dans chaque sous-dossier, les mêmes quatre tiroirs"),
        tableTiroirs([2200, 4600, 2940]),
        inter("Les grands dossiers"),
        tableau(
          [
            ["Grand dossier", 2500],
            ["Sous-dossier", 2700],
            ["Par exemple", 2900],
            ["À changer", 1640],
          ],
          plan.domaines.flatMap((d) => d.rubriques.map((r, i2) => [i2 ? "" : nomRubrique(d.code) + (d.reserve ? "\nAccès réservé" : ""), r.nom, r.exemples, ""])),
        ),
        inter("Accord"),
        tableau(
          [
            ["Qui", 3400],
            ["Avis et date", 6340],
          ],
          ["Les directions", "Les Archives départementales", "La DSI", "Le délégué à la protection des données", "La direction générale"].map((q) => [q, "\n"]),
        ),
        inter("Sources"),
        ...SOURCES_PLAN.map(puce),
      ],
      { nom: "Plan de rangement commun", pied: pied(version) },
    );
  }
  /* ==========================================================================
     S'Y RETROUVER (RG-74 à RG-77) — ajouté en 0.7.0
     Une recherche « Où ranger ? », des cartes lisibles sans clic, un entraînement de trois minutes,
     et une page à part pour les agents, qui n'ont pas besoin de l'audit.
     ========================================================================== */
  var modeAgents = () => $("plan-commun").dataset.mode === "agents",
    /* Dix documents tirés de cette liste. Un essai vérifie que la recherche trouve chacun d'eux à la bonne place. */
    DOCUMENTS = [
      ["La facture d’électricité de septembre", "032"],
      ["Une demande de congés", "053"],
      ["Le compte rendu de la réunion d’équipe", "021"],
      ["Le rapport d’activité de l’année", "022"],
      ["Une réclamation d’un habitant", "023"],
      ["La préparation budgétaire de l’an prochain", "031"],
      ["La demande d’aide à l’Europe pour un projet", "033"],
      ["Le cahier des charges d’un achat", "041"],
      ["L’avenant à un marché", "042"],
      ["Une fiche de poste", "051"],
      ["L’inscription à une formation", "054"],
      ["Le document unique des risques", "055"],
      ["Une déclaration de sinistre", "062"],
      ["Le contrôle de la chaufferie", "071"],
      ["Le bail d’un local", "073"],
      ["Le carnet de bord d’une voiture", "074"],
      ["Le mode d’emploi d’un logiciel", "081"],
      ["L’affiche d’une exposition", "091"],
      ["Un communiqué de presse", "092"],
      ["L’invitation à une inauguration", "093"],
      ["Une délibération", "011"],
      ["Un arrêté de délégation de signature", "013"],
      ["Une information préoccupante", "101"],
      ["L’agrément d’une assistante maternelle", "103"],
      ["Le plan d’aide d’une personne âgée", "111"],
      ["Une demande liée à un handicap", "112"],
      ["Le contrôle d’un dossier RSA", "121"],
      ["Une demande d’aide au logement", "124"],
      ["Les menus de la cantine", "132"],
      ["Les prévisions d’effectifs des collèges", "133"],
      ["Le calendrier des clubs sportifs", "143"],
      ["La liste des bénévoles d’une association", "145"],
      ["Le planning de viabilité hivernale", "151"],
      ["Une permission de voirie", "153"],
      ["L’analyse d’une station d’épuration", "161"],
      ["Le plan de gestion d’un espace naturel", "162"],
      ["Une aide du Département à une commune", "171"],
      ["Une étude technique pour une mairie", "172"],
      ["Un contrat de territoire", "173"],
      ["Le compte rendu d’un rendez-vous avec un maire", "176"],
      ["La convention d’un espace France services", "177"],
      ["La liste des hébergements touristiques", "174"],
      ["Un acte de mariage", "201"],
      ["La liste électorale", "202"],
      ["Une concession au cimetière", "203"],
      ["Une demande de passeport", "204"],
      ["Une inscription à l’école", "211"],
      ["Les menus de la cantine", "212"],
      ["Le règlement de la crèche", "213"],
      ["Le séjour d’été des adolescents", "214"],
      ["Une demande d’aide alimentaire", "221"],
      ["Le registre des personnes fragiles", "222"],
      ["Une demande de logement social", "223"],
      ["La révision du plan local d’urbanisme", "231"],
      ["Une déclaration préalable pour une clôture", "232"],
      ["L’étude d’un lotissement", "233"],
      ["La réfection d’un trottoir", "241"],
      ["Un arrêté de circulation pour un déménagement", "242"],
      ["Le contrôle des aires de jeux", "243"],
      ["Une panne d’éclairage public", "244"],
      ["Le rapport sur la qualité de l’eau", "251"],
      ["Le calendrier de collecte des déchets", "252"],
      ["Les panneaux solaires de l’école", "254"],
      ["Le programme du festival", "261"],
      ["Le planning du gymnase", "263"],
      ["La liste des associations de la commune", "264"],
      ["Le contrat de location de la salle des fêtes", "265"],
      ["Un rapport de la police municipale", "271"],
      ["Le plan communal de sauvegarde", "272"],
      ["Les emplacements du marché du samedi", "282"],
      ["La taxe de séjour", "283"],
      ["Le transfert d’une compétence à la communauté", "291"],
    ];

  /* tous les mots du plan, exemples compris, pour répondre dès les premières lettres */
  var motsDuPlan = () => {
    let plan = lePlan();
    if (plan.recherche) return plan.recherche;
    let l = [];
    for (let d of plan.domaines)
      for (let r of d.rubriques)
        for (let [texte, poids2] of [[r.nom, 3], [r.exemples, 3], [r.forts, 3], [r.courants, 3], [r.faibles, 1.5], [d.nom, 0.8], [d.forts, 0.8]])
          for (let t of texte.split(/,| et /)) {
            let f = formeDe(t).filter((m) => !VIDES.has(m));
            f.length && l.push({ code: r.code, f, poids: poids2, dit: t.trim() });
          }
    /* un mot présent partout (« plan », « étude ») compte moins qu'un mot rare (« chaudière ») */
    let ou2 = new Map();
    for (let x3 of l) for (let m of x3.f) (ou2.has(m) || ou2.set(m, new Set()), ou2.get(m).add(x3.code));
    let rare = (m) => 1 / (1 + Math.log2(ou2.get(m).size) * 0.7);
    for (let x3 of l) ((x3.r = x3.f.map(rare)), (x3.total = x3.r.reduce((a, b) => a + b, 0)));
    return (plan.recherche = l);
  };
  function chercherPlace(texte, codes = null) {
    let q = formeDe(texte).filter((m) => !VIDES.has(m) && m.length > 1).slice(0, 12);
    /* « dossier » ne dit rien quand un autre mot est là */
    if (q.length > 1) q = q.filter((m) => !/^dossiers?$/.test(m));
    if (!q.length) return [];
    let s = new Map(),
      faute = !1,
      noter2 = (x3, p, entier2) => {
        let y = s.get(x3.code) || { p: 0, dit: "", mieux: 0 };
        p > y.mieux && ((y.mieux = p), (y.dit = x3.dit));
        entier2 && x3.poids > 2 && (y.entier = !0);
        /* le meilleur indice compte plein, les autres départagent */
        ((y.p = Math.max(y.p, p) + Math.min(y.p, p) * 0.15), s.set(x3.code, y));
      },
      passer = (egal) => {
        for (let x3 of motsDuPlan()) {
          if (x3.code >= "90" || (codes && !codes.includes(x3.code.slice(0, 2)))) continue;
          let vus = 0,
            force = 0;
          x3.f.forEach((m, k) => q.some((t) => egal(m, t)) && (vus++, (force += x3.r[k])));
          if (!vus) continue;
          let entier2 = vus === x3.f.length;
          noter2(x3, entier2 ? x3.poids * (0.5 + force / Math.sqrt(vus)) + (vus - 1) * 1.6 : x3.poids * 0.55 * (force / x3.total) * Math.min(1, force), entier2);
        }
      };
    passer((m, t) => m === t);
    s.size || passer((m, t) => t.length > 2 && m.startsWith(t));
    /* une faute de frappe se devine, elle ne s’affirme pas */
    s.size || ((faute = !0), passer((m, t) => t.length > 4 && m.length > 4 && m[0] === t[0] && distance(m, t, t.length > 7 ? 2 : 1) <= (t.length > 7 ? 2 : 1)));
    /* la règle du mémo : une facture, un marché, un congé vont dans le dossier commun ; le reste suit la mission */
    let service2 = codes && codes.filter((c) => c >= "10").length < 4;
    for (let [c, y] of s) /^(032|04|05)/.test(c) && y.entier ? (y.p *= service2 ? 2 : 1.4) : service2 && (c >= "10" ? (y.p *= 1.35) : SUIT_LA_MISSION.test(c) && [...s.keys()].some((z) => z >= "10") && (y.p *= 0.45));
    let l = [...s].sort((a, b) => b[1].p - a[1].p || (a[0] < b[0] ? -1 : 1)),
      net2 = !faute && l.length && l[0][1].p >= 2.4 && (!l[1] || l[0][1].p >= l[1][1].p * 1.12);
    return l.filter((x3) => x3[1].p >= l[0][1].p * (net2 ? 0.5 : 0.4) && x3[1].p > 0.35).slice(0, 4).map(([code, y]) => ({ code, dit: y.dit, p: y.p, sur: !!net2, entier: !!y.entier }));
  }
  /* le tiroir, quand le mot tapé le dit */
  var tiroirDit = (t) => {
    let p = plierMot(t);
    return deReference(p) || /\bmodes? d emploi\b/.test(p) ? 0 : /\b(tableaux?|suivis?|listes?|excel|plannings?|calendriers?|registres?|annuaires?)\b/.test(p) ? 2 : -1;
  };
  function champOuRanger(codes, accueil2 = !1) {
    let zone = el("div", { classe: "reponse-rang", "aria-live": "polite" }),
      x3 = el("input", { type: "text", id: "ou-ranger", maxlength: "80", autocomplete: "off", placeholder: "Taper un mot : facture, congés, affiche…" }),
      dire3 = () => {
        let t = x3.value.trim(),
          l = t ? chercherPlace(t, codes) : [],
          su = t ? savoirDe(t) : null;
        /* un sigle connu va droit à sa place */
        if (su && su.sigle && su.sigle.code && (!codes || codes.includes(su.sigle.code.slice(0, 2)))) l = [{ code: su.sigle.code, dit: su.sigle.long, p: 9, sur: !0, entier: !0 }];
        /* un mot de tous les jours que le rangement ne connaît pas : la mission dit où */
        else if (su && su.mission && su.mission.code && !(l[0] && l[0].sur) && (!codes || codes.includes(su.mission.code.slice(0, 2)))) l = [{ code: su.mission.code, dit: t, p: 9, sur: !0, entier: !0 }, ...l.filter((y) => y.code !== su.mission.code)].slice(0, 3);
        if (!t) return zone.replaceChildren();
        /* le sujet d’un autre service : le dire, plutôt que de forcer une place ici */
        if (codes && !((l[0] || {}).sur && l[0].entier)) {
          let y = chercherPlace(t)[0];
          if (y && y.sur && y.entier && !codes.includes(y.code.slice(0, 2)))
            return zone.replaceChildren(
              el("div", { classe: "ailleurs-rang" }, el("p", {}, "Le dossier d’un autre service : ", el("strong", { texte: nomRubrique(y.code.slice(0, 2)) + " › " + lePlan().par.get(y.code).nom }), "."), el("small", { texte: "La pièce sert à une affaire du service ? La garder avec cette affaire." })),
            );
        }
        if (!l.length)
          return zone.replaceChildren(...[lignesSavoir(t), el("p", { classe: "rien-trouve" }, el("strong", { texte: "Aucune place trouvée pour ce mot. " }), "Essayer plus simple : ce que c’est (facture, contrat, liste) ou de quoi ça parle (école, route, formation).")].filter(Boolean));
        /* un doute se dit : plusieurs places possibles, aucune mise en avant */
        if (!l[0].sur)
          return zone.replaceChildren(
            el("p", { classe: "ou-bien", texte: "Pas sûr. Peut-être ici :" }),
            lignesSavoir(t),
            el("ul", { classe: "peut-etre" }, l.slice(0, 3).map((y) => el("li", {}, el("strong", { texte: nomComplet(y.code) }), el("small", { texte: "Avec : " + lePlan().par.get(y.code).exemples + "." })))),
          );
        let r = lePlan().par.get(l[0].code),
          k = tiroirDit(t);
        zone.replaceChildren(...[
          el(
            "div",
            { classe: "place-trouvee" },
            icone("dossier"),
            el(
              "div",
              {},
              el("p", { classe: "chemin" }, el("span", { texte: nomRubrique(r.domaine) }), el("i", { "aria-hidden": "true", texte: "›" }), el("strong", { texte: r.nom }), k >= 0 ? [el("i", { "aria-hidden": "true", texte: "›" }), el("span", { classe: "t" + k, texte: TIROIRS[k].nom })] : null),
              el("small", { texte: "Avec : " + r.exemples + "." }),
            ),
          ),
          lignesSavoir(t),
          l.length > 1 ? el("p", { classe: "ou-bien" }, "Ou bien : ", l.slice(1).map((y, i2) => [i2 ? ", " : "", nomComplet(y.code)])) : null,
        ].filter(Boolean));
      };
    x3.addEventListener("input", dire3);
    return el("div", { classe: "bloc-rang" + (accueil2 ? " grand-rang" : "") }, el("label", { for: "ou-ranger", texte: "Où ranger ?" }), el("div", { classe: "champ" }, el("span", { classe: "loupe" }, icone("loupe")), x3), zone);
  }
  var cartesDossiers = (domaines2, titre2 = "h4") =>
    el(
      "ul",
      { classe: "cartes-dossiers" },
      domaines2.map((d) =>
        el(
          "li",
          {},
          el(titre2, {}, icone("dossier"), el("span", { texte: nomRubrique(d.code) })),
          d.reserve ? el("small", { classe: "reserve", texte: "Accès réservé" }) : null,
          el("ul", {}, d.rubriques.map((r) => el("li", {}, el("strong", { texte: r.nom }), el("small", { texte: r.exemples })))),
        ),
      ),
    );

  /* ---------- l'entraînement ---------- */
  var montrer = (...x3) => (modeAgents() ? ($("vue").replaceChildren(...x3.flat().filter(Boolean)), window.scrollTo(0, 0)) : page("plan", ...x3)),
    melanger = (l) => l.map((x3) => [Math.random(), x3]).sort((a, b) => a[0] - b[0]).map((x3) => x3[1]);
  function entrainement(codes) {
    let vus = codes.filter((c) => c < "90"),
      possibles = DOCUMENTS.filter((x3) => lePlan().par.has(x3[1]) && vus.includes(x3[1].slice(0, 2))),
      mission = melanger(possibles.filter((x3) => x3[1] >= "10")).slice(0, 3),
      docs = melanger([...mission, ...melanger(possibles.filter((x3) => x3[1] < "10")).slice(0, 10 - mission.length)]),
      sorties = [],
      fin2 = () => {
        let ok = sorties.filter((x3) => x3.ok).length;
        montrer(
          el(
            "div",
            { classe: "feuille essai" },
            el("h2", { tabindex: "-1", id: "essai-fin", texte: pluriel(ok, "document", "documents") + " sur " + docs.length + " du premier coup" }),
            el("p", { texte: ok >= docs.length * 0.7 ? "Le plan est clair. Les autres se retrouvent avec « Où ranger ? »." : "Ce n’est pas une note. Les erreurs montrent les noms à changer dans le plan." }),
            ok < docs.length
              ? el("ul", { classe: "fichiers" }, sorties.filter((x3) => !x3.ok).map((x3) => el("li", { classe: "place-ligne" }, el("span", { classe: "fichier-nom" }, el("strong", { texte: x3.doc }), el("small", { texte: "Sa place : " + nomComplet(x3.code) + ". Réponse donnée : " + nomComplet(x3.dit) })))))
              : null,
            el(
              "div",
              { classe: "actions" },
              bouton(
                "bouton principal",
                "Enregistrer le résultat, sans nom",
                () => (
                  telecharger("Essai du plan " + new Date().toISOString().slice(0, 16).replace(/\D/g, "") + ".csv", csv([["Document", "Place attendue", "Réponse", "Du premier coup", "Plan"], ...sorties.map((x3) => [x3.doc, nomComplet(x3.code), nomComplet(x3.dit), x3.ok ? "oui" : "non", lePlan().empreinte])]), "text/csv;charset=utf-8"),
                  annoncer("C’est prêt, dans les téléchargements.")
                ),
                "baisser",
                { id: "essai-garder" },
              ),
              bouton("bouton", "Recommencer", () => entrainement(codes), "coche"),
              bouton("bouton", "Terminé", () => (modeAgents() ? pageAgents() : planCommun()), "croix"),
            ),
          ),
        );
        $("essai-fin").focus({ preventScroll: !0 });
      },
      poser2 = (i2) => {
        let [doc, code] = docs[i2],
          bon2 = lePlan().par.get(code),
          suite = el("div", { classe: "suite-essai" }),
          retour = el("p", { classe: "retour-essai", role: "status" }),
          finir3 = (dit) => {
            let ok = dit === code;
            sorties.push({ doc, code, dit, ok });
            (retour.classList.toggle("juste", ok), retour.replaceChildren(ok ? "C’est ça : " : "Sa place : ", el("strong", { texte: nomComplet(code) }), ok ? "." : ". Avec : " + bon2.exemples + "."));
            zone.querySelectorAll("button").forEach((b) => (b.disabled = !0));
            let b = bouton("bouton principal", i2 + 1 < docs.length ? "Document suivant" : "Voir le résultat", () => (i2 + 1 < docs.length ? poser2(i2 + 1) : fin2()), null, { id: "essai-suite" });
            (suite.append(b), b.focus({ preventScroll: !0 }));
          },
          zone = el("div", {}),
          premier = el(
            "div",
            { classe: "choix-essai" },
            vus.map((c) =>
              bouton("piste", nomRubrique(c), (e) => {
                (premier.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))),
                  c !== code.slice(0, 2)
                    ? finir3(c)
                    : (second.replaceChildren(el("p", { classe: "etiquette", texte: "Et plus précisément ?" }), el("div", { classe: "choix-essai" }, lePlan().domaines.find((d) => d.code === c).rubriques.map((r) => bouton("piste", r.nom, () => finir3(r.code))))),
                      second.querySelector("button").focus({ preventScroll: !0 })));
              }),
            ),
          ),
          second = el("div", {});
        zone.append(premier, second);
        montrer(el("div", { classe: "feuille essai" }, el("p", { classe: "partie", texte: "Document " + (i2 + 1) + " sur " + docs.length }), el("h2", { tabindex: "-1", id: "essai-doc", texte: doc }), el("p", { texte: "Dans quel grand dossier ?" }), zone, retour, suite, bouton("lien", "Arrêter", () => (modeAgents() ? pageAgents() : planCommun()))));
        $("essai-doc").focus({ preventScroll: !0 });
      };
    poser2(0);
  }
  /* les résultats de plusieurs agents : où le plan ne se comprend pas */
  async function lireEssais(l) {
    let par = new Map(),
      n = 0,
      autres = 0;
    for (let [, f] of l) {
      if (f.size > 1e6) continue;
      let L4 = decouperCsv(texteDe(new Uint8Array(await f.arrayBuffer()))).lignes;
      if (!L4.length || plierMot(L4[0][0] || "") !== "document" || plierMot(L4[0][1] || "") !== "place attendue") continue;
      if (L4[1] && L4[1][4] !== lePlan().empreinte) {
        autres++;
        continue;
      }
      n++;
      for (let x3 of L4.slice(1)) {
        if (!x3[0]) continue;
        let y = par.get(x3[0]) || { attendu: x3[1], n: 0, ok: 0, faux: new Map() };
        (y.n++, x3[3] === "oui" ? y.ok++ : y.faux.set(x3[2], (y.faux.get(x3[2]) || 0) + 1), par.set(x3[0], y));
      }
    }
    if (!n) return annoncer(autres ? "Ces résultats ont été faits avec un autre plan." : "Aucun résultat reconnu.");
    let lignes = [...par].sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n || b[1].n - a[1].n),
      revoir = lignes.filter(([, y]) => y.ok / y.n < 0.7).length;
    $("bilan-essais").replaceChildren(
      el("p", { classe: "douce" }, el("strong", { texte: pluriel(n, "agent", "agents") + ". " }), revoir ? pluriel(revoir, "document mal rangé par plus de trois agents sur dix", "documents mal rangés par plus de trois agents sur dix") + " : changer le nom ou les exemples." : "Chaque document est bien rangé par au moins sept agents sur dix.", n < 10 ? " Moins de dix agents : un indice, pas une preuve." : ""),
      table(
        ["Document", "Bien rangé", "Place attendue", "Erreur la plus fréquente"],
        lignes.map(([d, y]) => [d, Math.round((100 * y.ok) / y.n) + " % (" + y.ok + " sur " + y.n + ")", y.attendu, [...y.faux].sort((a, b) => b[1] - a[1]).map((z) => z[0])[0] || "–"]),
        "Résultats des essais",
      ),
    );
  }

  /* ---------- la page des agents ---------- */
  function pageAgents() {
    let d = $("plan-commun").dataset,
      codes = dossiersDuService((d.missions || "").split(",").filter(Boolean)),
      l = lePlan().domaines.filter((x3) => codes.includes(x3.code));
    $("vue").replaceChildren(
      el(
        "div",
        { classe: "feuille large agents" },
        champOuRanger(codes, !0),
        el("h2", { texte: "Les " + ({ 10: "dix", 11: "onze" }[l.length] || l.length) + " grands dossiers" }),
        cartesDossiers(l, "h3"),
        el("h2", { texte: "Dans chacun, les mêmes quatre tiroirs" }),
        tiroirsEnCartes(),
        el(
          "div",
          { classe: "douce rappel" },
          el("p", {}, el("strong", { texte: "Deux places possibles ? " }), "Facture, marché, congés : le dossier commun. Le reste : la mission."),
          el("p", {}, el("strong", { texte: "Un seul exemplaire, un nom clair. " }), "La date, puis le sujet : « 2027-01-15 Compte rendu réunion équipe »."),
          el("div", { classe: "actions" }, bouton("bouton principal", "S’entraîner avec dix documents", () => entrainement(codes), "coche", { id: "entrainer" }), bouton("bouton", "Imprimer", () => window.print(), "imprimer")),
        ),
      ),
    );
    window.scrollTo(0, 0);
  }
  function demarrerAgents() {
    let d = $("plan-commun").dataset;
    document.title = "Où ranger ?";
    $("titre-guide").textContent = "Où ranger ?";
    $("etat-guide").textContent = d.service || "Le plan de rangement commun";
    $("pied-guide").textContent = "Fonctionne sur le poste, sans Internet. Repère du plan : " + lePlan().empreinte + ".";
    ($("b-affichage").addEventListener("click", reglages), $("b-fin-affichage").addEventListener("click", () => $("d-affichage").close()), pageAgents());
  }

  /* ==========================================================================
     LES FICHES DE CATALOGUE (RG-65 à RG-69) — ajouté en 0.6.0
     La méthode INSPIRE des données géographiques (décrire, identifier, dire qui répond et qui peut utiliser),
     étendue à tous les tableaux. L'outil remplit ce qu'il voit ; cinq réponses restent à la direction.
     ========================================================================== */
  var RYTHMES = [
      ["", "À préciser", ""],
      ["continu", "En continu", "CONT"],
      ["jour", "Chaque jour", "DAILY"],
      ["semaine", "Chaque semaine", "WEEKLY"],
      ["mois", "Chaque mois", "MONTHLY"],
      ["trimestre", "Chaque trimestre", "QUARTERLY"],
      ["an", "Chaque année", "ANNUAL"],
      ["demande", "Sans rythme fixe", "IRREG"],
    ],
    ACCES = [
      ["", "À préciser", ""],
      ["service", "Réservé au service", "NON_PUBLIC"],
      ["administration", "Toute l’administration", "RESTRICTED"],
      ["public", "Publiable en données ouvertes", "PUBLIC"],
    ],
    USAGES_IA = [
      ["", "À décider"],
      ["non", "Pas d’IA"],
      ["lire", "Une IA peut lire"],
      ["agir", "Un agent IA peut agir, sous contrôle"],
    ],
    A_ECRIRE = [
      ["resume", "À quoi sert-il ?", "Suivre les aides aux clubs"],
      ["responsable", "Qui en répond ?", "Une fonction, pas un nom"],
      ["maj", "Mis à jour quand ?", RYTHMES],
      ["acces", "Qui peut le consulter ?", ACCES],
      ["ia", "Et une IA ?", USAGES_IA],
    ],
    ELEMENTS_AUTO = 14,
    LOCALISABLE = /^(insee|postal)$/,
    TITRE_LIEU = /\b(adresse|commune|canton|latitude|longitude|coordonnees? (x|y|gps|lambert)|parcelle|geometrie|code insee)\b/,
    choixDe = (l, v) => (l.find((x3) => x3[0] === v) || l[0])[1];

  function identifiant(texte) {
    let a = 2166136261,
      b = 5381;
    for (let ch of texte) ((a = Math.imul(a ^ ch.codePointAt(0), 16777619)), (b = Math.imul(b, 33) ^ ch.codePointAt(0)));
    return "dac-" + ((a >>> 0).toString(36).padStart(7, "0").slice(-5) + (b >>> 0).toString(36).padStart(7, "0").slice(-5));
  }
  var catNeuf = (t, racine) => ({ id: identifiant(plierMot(racine || "") + "|" + t.chemin), resume: "", responsable: "", maj: "", acces: "", ia: "", place: "" }),
    ficheDe = (t, racine = "") => t.cat || (t.cat = catNeuf(t, racine)),
    manques = (c) => A_ECRIRE.filter(([k]) => k !== "ia" && (!c || !c[k])).map((x3) => x3[1]),
    estComplete = (t) => !!t.cat && !manques(t.cat).length,
    sensibleT = (t) => t.perso.some((p) => /^(sensible|social)$/.test(p)),
    lieuxDe = (t) => t.cols.filter((c) => LOCALISABLE.test(c.nature) || TITRE_LIEU.test(plierMot(c.titre))).map((c) => c.titre).filter(Boolean),
    clesDe = (t) => [...new Set(t.cols.map((c) => c.nature).filter((n) => /^(siret|siren|uai|insee)$/.test(n)))].map((n) => n.toUpperCase()),
    /* ce que les règles proposent pour l'IA ; la décision revient au responsable */
    avisIA = (t) =>
      sensibleT(t)
        ? ["non", "Données sensibles ou sociales : avis du délégué à la protection des données avant tout essai."]
        : t.graves
          ? ["non", "Pas encore : " + pl(t.graves, "défaut fausse", "défauts faussent") + " les résultats. Corriger d’abord."]
          : ["lire", "Lecture possible si le responsable est d’accord" + (t.perso.length ? ", avec les droits de chaque agent : il y a des données de personnes." : ".")],
    alerteCat = (t) => {
      let c = t.cat || {};
      return c.acces === "public" && t.perso.length
        ? "Contient des données de personnes : publiable seulement après les avoir retirées."
        : c.ia === "agir" && (t.graves || sensibleT(t))
          ? "Un agent IA ne devrait pas agir ici : " + (sensibleT(t) ? "données sensibles." : "des défauts faussent les résultats.")
          : c.ia === "lire" && sensibleT(t)
            ? "Données sensibles : l’avis du délégué à la protection des données est nécessaire."
            : "";
    },
    description = (t) =>
      "Tableau" +
      (t.objet ? " sur « " + t.objet.toLowerCase() + " »" : "") +
      ", " +
      pl(t.lignes, "ligne", "lignes") +
      " et " +
      pl(t.colonnes, "colonne", "colonnes") +
      (t.cols.length ? " : " + [...new Set(t.cols.map((c) => c.titre).filter(Boolean))].slice(0, 6).join(", ") + (t.cols.length > 6 ? "…" : "") : "") +
      ".",
    qualiteT = (t) =>
      Object.entries(CRITERES)
        .filter(([k]) => t.criteres[k] !== null && t.criteres[k] !== void 0)
        .map(([k, c]) => c.nom + " " + t.criteres[k] + " %")
        .join(", ") + (t.graves ? ". " + pl(t.graves, "défaut qui fausse", "défauts qui faussent") + " les résultats" : "");

  /* les éléments, dans l'ordre des métadonnées INSPIRE (guide CNIG v2.0), avec leur équivalent */
  function elementsCat(t, { direction: dir = "", redacteur = "", date = Date.now(), racine = "" } = {}) {
    let c = t.cat || catNeuf(t, racine),
      place = c.place && lePlan().par.has(c.place) ? c.place : "",
      r = place && lePlan().par.get(place),
      lieux = lieuxDe(t);
    return [
      ["Intitulé", titreDepuisNom(t.nom), "Intitulé de la ressource"],
      ["À quoi il sert", c.resume, "Résumé", "resume"],
      ["Contenu", description(t), "Résumé"],
      ["Type", "Tableau de bureautique", "Type de ressource"],
      ["Emplacement", (racine ? racine + "/" : "") + t.chemin, "Localisateur de la ressource"],
      ["Identifiant", c.id, "Identificateur de ressource unique"],
      ["Format", extension(t.nom).toUpperCase(), "Encodage"],
      ["Place dans le rangement commun", place ? nomComplet(place) : "", "Catégorie thématique"],
      ["Mots-clés", [t.objet, ...new Set(t.cols.filter((x3) => !x3.perso).map((x3) => x3.titre).filter(Boolean))].filter(Boolean).slice(0, 7).join(", "), "Mots-clés"],
      ["Se place sur une carte", lieux.length ? "Oui, par : " + lieux.slice(0, 4).join(", ") + (r && r.inspire ? ". Thème INSPIRE possible : " + r.inspire : "") : "Non", "Étendue et mot-clé « thème INSPIRE »"],
      ["Dernière mise à jour", court(t.date) || "Inconnue", "Dates de référence"],
      ["Rythme de mise à jour", c.maj ? choixDe(RYTHMES, c.maj) : "", "Dates de référence (complément)", "maj"],
      ["Qualité mesurée", qualiteT(t), "Généalogie et qualité"],
      ["Identifiants communs", clesDe(t).join(", ") || "Aucun", "Conformité et interopérabilité"],
      ["Qui peut le consulter", c.acces ? choixDe(ACCES, c.acces) : "", "Conditions d’accès et d’utilisation", "acces"],
      ["Données de personnes", t.perso.map((p) => PERSO_NOMS[p]).join(", ") || "Aucune repérée", "Restrictions d’accès public"],
      ["Responsable", c.responsable, "Partie responsable et rôle", "responsable"],
      ...(voletIA() ? [["Usage par une IA", c.ia ? choixDe(USAGES_IA, c.ia) : "", "Ajout, absent d’INSPIRE", "ia"]] : []),
      ["Fiche tenue par", [dir, redacteur, court(date)].filter(Boolean).join(", "), "Contact et date des métadonnées"],
    ];
  }

  /* ---------- le catalogue en tableau ---------- */
  function catalogueInspireCsv(fiches2) {
    let modele = null,
      l = [];
    for (let f of fiches2) {
      let racine = f.dossiers.length === 1 ? f.dossiers[0].racine : "";
      for (let t of f.tableaux) {
        let e = elementsCat(t, { direction: f.direction, redacteur: f.redacteur, date: f.date, racine });
        modele || (modele = e);
        l.push([f.direction, ...e.map((x3) => x3[1]), manques(t.cat).length ? "À compléter : " + manques(t.cat).join(" ; ") : "Complète"]);
      }
      for (let b of f.bases) {
        let v = Object.fromEntries([
          ["Intitulé", b.nom],
          ["Contenu", "Base de données : " + pl(b.n, "table", "tables") + ", " + pl(b.lignes, "ligne", "lignes") + "."],
          ["Type", "Base de données"],
          ["Identifiant", identifiant(plierMot(f.direction) + "|base|" + b.nom)],
          ["Données de personnes", b.sensibles ? pl(b.sensibles, "table sensible ou sociale", "tables sensibles ou sociales") : "Aucune repérée"],
          ["Fiche tenue par", [f.direction, court(f.date)].filter(Boolean).join(", ")],
        ]);
        modele || (modele = elementsCat({ nom: "", chemin: "", objet: "", lignes: 0, colonnes: 0, cols: [], perso: [], criteres: {}, graves: 0, date: 0 }));
        l.push([f.direction, ...modele.map((x3) => v[x3[0]] || ""), "À compléter avec la DSI"]);
      }
    }
    return csv([["Direction", ...(modele || []).map((x3) => x3[0]), "État de la fiche"], ["", ...(modele || []).map((x3) => "INSPIRE : " + x3[2]), ""], ...l]);
  }

  /* ---------- le catalogue pour les machines : DCAT (W3C), en JSON-LD ---------- */
  function catalogueDcat(fiches2, nom = "") {
    let EU = "http://publications.europa.eu/resource/authority/",
      jourDcat = (t) => ({ "@type": "xsd:date", "@value": new Date(t).toISOString().slice(0, 10) }),
      fr = (t) => ({ "@language": "fr", "@value": t }),
      theme = (c) => ({ "@id": "urn:dossiers-au-clair:plan:" + c }),
      utilises = new Set(),
      agent = (d) => ({ "@type": "foaf:Agent", "foaf:name": fr(d || "Direction à préciser") }),
      jeux = fiches2.flatMap((f) =>
        f.tableaux.map((t) => {
          let c = t.cat || catNeuf(t, f.dossiers.length === 1 ? f.dossiers[0].racine : ""),
            r = c.place && lePlan().par.get(c.place),
            rythme = (RYTHMES.find((x3) => x3[0] === c.maj) || [])[2],
            acces = (ACCES.find((x3) => x3[0] === c.acces) || [])[2];
          c.place && r && utilises.add(c.place);
          return {
            "@id": "urn:dossiers-au-clair:donnees:" + c.id,
            "@type": "dcat:Dataset",
            "dct:identifier": c.id,
            "dct:title": fr(titreDepuisNom(t.nom)),
            "dct:description": fr([c.resume && c.resume.replace(/[.\s]+$/, "") + ".", description(t)].filter(Boolean).join(" ")),
            "dct:publisher": agent(f.direction),
            ...(c.responsable ? { "dcat:contactPoint": { "@type": "vcard:Organization", "vcard:fn": c.responsable } } : {}),
            ...(t.objet ? { "dcat:keyword": [fr(t.objet)] } : {}),
            ...(r ? { "dcat:theme": theme(c.place) } : {}),
            ...(t.date ? { "dct:modified": jourDcat(t.date) } : {}),
            ...(rythme ? { "dct:accrualPeriodicity": { "@id": EU + "frequency/" + rythme } } : {}),
            ...(acces ? { "dct:accessRights": { "@id": EU + "access-right/" + acces } } : {}),
            "dct:language": { "@id": EU + "language/FRA" },
            "dct:provenance": { "@type": "dct:ProvenanceStatement", "rdfs:label": fr(qualiteT(t) || "Qualité non mesurée") },
            ...(c.ia ? { "dac:usageIA": c.ia } : {}),
            "dac:donneesDePersonnes": t.perso,
            "dac:identifiantsCommuns": clesDe(t),
          };
        }),
      );
    return JSON.stringify(
      {
        "@context": {
          dcat: "http://www.w3.org/ns/dcat#",
          dct: "http://purl.org/dc/terms/",
          foaf: "http://xmlns.com/foaf/0.1/",
          vcard: "http://www.w3.org/2006/vcard/ns#",
          skos: "http://www.w3.org/2004/02/skos/core#",
          rdfs: "http://www.w3.org/2000/01/rdf-schema#",
          xsd: "http://www.w3.org/2001/XMLSchema#",
          dac: "urn:dossiers-au-clair:vocabulaire:",
        },
        "@graph": [
          {
            "@id": "urn:dossiers-au-clair:catalogue",
            "@type": "dcat:Catalog",
            "dct:title": fr(nom || "Catalogue des données"),
            "dct:description": fr("Catalogue préparé avec l’outil « Dossiers au clair », à partir des fiches des directions. Usage interne."),
            "dct:publisher": agent("Administration à préciser"),
            "dct:language": { "@id": EU + "language/FRA" },
            "dct:modified": jourDcat(Date.now()),
            "dcat:themeTaxonomy": { "@id": "urn:dossiers-au-clair:plan" },
            "dcat:dataset": jeux.map((x3) => ({ "@id": x3["@id"] })),
          },
          { "@id": "urn:dossiers-au-clair:plan", "@type": "skos:ConceptScheme", "dct:title": fr("Plan de rangement commun " + lePlan().empreinte) },
          ...[...utilises].sort().map((c) => ({ "@id": "urn:dossiers-au-clair:plan:" + c, "@type": "skos:Concept", "skos:notation": c, "skos:prefLabel": fr(lePlan().par.get(c).nom), "skos:inScheme": { "@id": "urn:dossiers-au-clair:plan" } })),
          ...jeux,
        ],
      },
      null,
      1,
    );
  }

  /* ==========================================================================
     L'UNIVERS COLLECTIVITÉS (RG-122 à RG-129) — ajouté en 0.17.0
     Un savoir posé à la fabrication : qui fait quoi, les mots des gens et les mots officiels, les sigles des pièces.
     Il s'allume quand le dossier ressemble à celui d'une collectivité, il reste éteint ailleurs, et cela se change d'un geste.
     Aucun avis juridique : les missions sont dites en une phrase, avec l'article et la date du relevé.
     ========================================================================== */
  var UNIVERS_DEPART = "auto",
    RELEVE_DROIT = "31 décembre 2026",
    modeUnivers = null,
    QUI_EST = { commune: "une mairie", interco: "une intercommunalité", departement: "un Département", region: "une Région" },
    /* des mots qu'on ne rencontre guère hors d'une collectivité ; le deuxième terme dit laquelle, quand il le dit */
    INDICES_COLLECTIVITE = [
      [/\bdeliberations?\b/, "", "délibération"],
      [/\bcontroles? de legalite\b/, "", "contrôle de légalité"],
      [/\btitres? de recettes?\b/, "", "titre de recettes"],
      [/\bregies? (de recettes|d avances)\b|\bregisseur/, "", "régie"],
      [/\bm ?(14|52|57)\b/, "", "M57"],
      [/\bcnfpt\b/, "", "CNFPT"],
      [/\brifseep\b/, "", "RIFSEEP"],
      [/\bfonction publique territoriale\b|\bagents? territoria(l|ux)\b/, "", "fonction publique territoriale"],
      [/\bfctva\b/, "", "FCTVA"],
      [/\b(detr|dsil)\b/, "", "DETR, DSIL"],
      [/\bbudgets? primitifs?\b|\bdebats? d orientations? budgetaires?\b/, "", "budget primitif"],
      [/\bcommissions? d appel d offres\b/, "", "commission d’appel d’offres"],
      [/\bconvocations? (du )?conseil\b|\bseances? du conseil\b/, "", "séance du conseil"],
      [/\bdeclarations? d intention d aliener\b|\bdia\b/, "commune", "DIA"],
      [/\bmairies?\b/, "commune", "mairie"],
      [/\bconseils? municipa(l|ux)\b|\bconseiller(e)?s? municipa(l|ux|le|les)\b/, "commune", "conseil municipal"],
      [/\betat civil\b|\bmariages?\b.*\bdeces\b/, "commune", "état civil"],
      [/\blistes? electorales?\b|\bbureaux? de vote\b/, "commune", "listes électorales"],
      [/\bcimetieres?\b|\bcolumbarium\b|\bconcessions? funeraires?\b/, "commune", "cimetière"],
      [/\bplu\b|\bplans? loca(l|ux) d urbanisme\b/, "commune", "PLU"],
      [/\bccas\b/, "commune", "CCAS"],
      [/\bpolice municipale\b|\bgardes? champetres?\b/, "commune", "police municipale"],
      [/\bbulletins? municipa(l|ux)\b/, "commune", "bulletin municipal"],
      [/\bsalles? des fetes\b|\bsalle polyvalente\b/, "commune", "salle des fêtes"],
      [/\baffaires? scolaires?\b|\batsem\b/, "commune", "affaires scolaires"],
      [/\badjoints? (au|du) maire\b|\bdu maire\b|\bm le maire\b/, "commune", "maire"],
      [/\bconseils? communautaires?\b|\bconseiller(e)?s? communautaires?\b/, "interco", "conseil communautaire"],
      [/\bcommunautes? (de communes|d agglomeration|urbaine)\b|\bcomcom\b|\bepci\b/, "interco", "communauté de communes"],
      [/\bclect\b|\battributions? de compensation\b/, "interco", "CLECT"],
      [/\bplui\b|\bscot\b/, "interco", "PLUi, SCoT"],
      [/\bgemapi\b|\bspanc\b/, "interco", "GEMAPI, SPANC"],
      [/\bconferences? des maires\b|\btransferts? de competences?\b/, "interco", "transfert de compétence"],
      [/\bconseils? departementa(l|ux)\b|\bconseil general\b/, "departement", "conseil départemental"],
      [/\brsa\b/, "departement", "RSA"],
      [/\b(apa|pch)\b/, "departement", "APA, PCH"],
      [/\baide sociale a l enfance\b|\bprotection de l enfance\b|\bassistants? familiaux\b/, "departement", "protection de l’enfance"],
      [/\b(mdph|mda)\b/, "departement", "MDPH"],
      [/\bpmi\b|\bprotection maternelle\b/, "departement", "PMI"],
      [/\bcolleges?\b/, "departement", "collèges"],
      [/\broutes? departementales?\b|\brd \d+\b/, "departement", "routes départementales"],
      [/\bcommission permanente\b/, "departement", "commission permanente"],
      [/\bconseil regional\b/, "region", "conseil régional"],
      [/\blycees?\b/, "region", "lycées"],
      [/\bsraddet\b/, "region", "SRADDET"],
    ];
  /* le dossier ressemble-t-il à celui d'une collectivité, et de laquelle ? Trois indices différents au moins. */
  function reconnaitre(l, racine = "") {
    let vus = new Map(),
      portes = 0,
      utiles = l.filter((f) => f.genre !== "logiciel"),
      memo = new Map();
    for (let f of utiles) {
      let cle = f.dossiers.join("/"),
        d = memo.get(cle);
      if (!d) ((d = trouverIndices(racine + "/" + cle)), memo.set(cle, d));
      let t = new Set([...d, ...trouverIndices(f.nom.replace(/\.[^.]*$/, ""))]);
      t.size && portes++;
      for (let k of t) vus.set(k, (vus.get(k) || 0) + 1);
    }
    let mots = [...vus].sort((a, b) => b[1] - a[1]).map(([k]) => INDICES_COLLECTIVITE[k]),
      part = utiles.length ? portes / utiles.length : 0,
      types = {};
    for (let [, t] of mots) t && (types[t] = (types[t] || 0) + 1);
    let rang = Object.entries(types).sort((a, b) => b[1] - a[1]),
      nomme = trouverIndices(racine).map((k) => INDICES_COLLECTIVITE[k][1]).filter(Boolean)[0],
      type = nomme || (rang.length && (!rang[1] || rang[0][1] > rang[1][1]) ? rang[0][0] : rang.length && rang[0][1] === rang[1][1] && rang.some((x3) => x3[0] === "commune") ? "commune" : "");
    /* un seul service, sorti de sa mairie, ne dit ni « mairie » ni « délibération », mais il ne parle que de sa mission */
    let metier = new Set(),
      sujets = 0;
    if (mots.length < 3) {
      let codes = new Map(),
        dits = (t) => {
          if (!codes.has(t)) {
            let m = new Set();
            for (let x3 of indices(t)) if (x3.code.length === 3 && x3.code >= "10" && x3.code < "90" && x3.poids > 2) m.add(x3.dit);
            codes.set(t, m);
          }
          return codes.get(t);
        };
      for (let t of dits(racine)) metier.add(t);
      for (let f of utiles) {
        let m = [f.n, ...f.dossiers.map(nomUtile)].flatMap((t) => [...dits(t)]);
        m.length && sujets++;
        for (let t of m) metier.add(t);
      }
    }
    let service = metier.size > 2 && sujets >= (mots.length ? 0.08 : 0.3) * utiles.length;
    /* une entreprise de travaux croise aussi des mairies et des permis : il faut plusieurs indices, et qu'ils comptent dans le dossier */
    return { allume: (mots.length > 2 && part >= 0.02) || (!!nomme && mots.length > 1) || service, type, mots: service ? [...mots.map((x3) => x3[2]), ...metier].slice(0, 5) : mots.map((x3) => x3[2]), part };
  }
  function trouverIndices(t) {
    let p = plierMot(t),
      l = [];
    INDICES_COLLECTIVITE.forEach(([re], k) => re.test(p) && l.push(k));
    return l;
  }
  function lireMode() {
    return modeUnivers || (modeUnivers = memoire.lire("univers", UNIVERS_DEPART));
  }
  function universAllume() {
    let m = lireMode();
    return m === "oui" || (m !== "non" && !(S2 && S2.U && !S2.U.allume));
  }
  /* éteint : les neuf dossiers communs seulement, sans mairie, sans élus, sans mission */
  var NOMS_ETEINTS = {
      "01": ["Direction et décisions", ""],
      "011": ["Réunions de direction", "ordres du jour, comptes rendus, décisions"],
      "012": ["Direction", "courriers, rendez-vous, notes"],
      "013": ["Signatures et pouvoirs", "délégations, pouvoirs, procurations"],
      "033": ["Aides et subventions", "demandes, conventions, bilans"],
      "056": ["Représentants du personnel", "réunions, élections, accords"],
      "902": ["Organismes partenaires", "la seule liste à jour des partenaires"],
      "903": ["Établissements", "la seule liste à jour des établissements"],
    },
    eteindrePlan = (lignes) => [lignes[0], ...lignes.slice(1).filter((l) => l[0] < "10" || l[0] >= "90").map((l) => (NOMS_ETEINTS[l[0]] ? [l[0], NOMS_ETEINTS[l[0]][0], NOMS_ETEINTS[l[0]][1] || l[2], ...l.slice(3)] : l))];

  /* ---------- qui fait quoi, et comment cela se dit ----------
     [mot officiel, mots de tous les jours, dossiers côté mairie, dossiers côté Département, qui en est chargé, article] */
  var MISSIONS = [
    ["Restauration scolaire", "cantine, cantine scolaire, menus, repas des enfants", "212", "132", "Écoles : la commune. Collèges : le Département. Lycées : la Région.", "Code de l’éducation, L212-4, L213-2 et L214-6"],
    ["Établissements scolaires", "école, écoles, collège, collèges, lycée, lycées, classe", "211", "131,133", "Écoles : la commune. Collèges : le Département. Lycées : la Région.", "Code de l’éducation, L212-4, L213-2 et L214-6"],
    ["Accueil du jeune enfant", "crèche, crèches, halte-garderie, nounou, garde d’enfants", "213", "", "La commune organise l’accueil des moins de trois ans.", "Code de l’action sociale et des familles, L214-1-3"],
    ["Protection maternelle et infantile", "pmi, consultation de nourrissons, agrément des nounous", "", "102,103", "Le Département.", "Code de la santé publique, L2112-1"],
    ["Aide sociale à l’enfance", "ase, enfants placés, foyer de l’enfance, protection de l’enfance", "", "101", "Le Département.", "Code de l’action sociale et des familles, L221-1"],
    ["Revenu de solidarité active", "rsa, rmi", "", "121,122", "Le Département l’attribue, ou délègue cette décision.", "Code de l’action sociale et des familles, L262-13"],
    ["Allocation personnalisée d’autonomie", "apa, aide aux personnes âgées, maintien à domicile", "222", "111", "Le Département l’accorde. Le centre d’action sociale aide à préparer la demande.", "Code de l’action sociale et des familles, L232-12 et L123-5"],
    ["Aide sociale facultative", "secours, bons alimentaires, coup de pouce, colis alimentaire", "221", "123", "Le centre communal d’action sociale. Les prestations légales : le Département.", "Code de l’action sociale et des familles, L123-5 et L121-1"],
    ["Collecte et traitement des déchets ménagers", "ordures, ordures ménagères, poubelles, déchets, tri, bacs, déchetterie", "252", "164", "L’intercommunalité ou un syndicat, le plus souvent.", "Code général des collectivités territoriales, L2224-13 et L5214-16"],
    ["Eau potable", "eau, eau du robinet, facture d’eau, fuite d’eau", "251", "161", "La commune, ou l’intercommunalité à qui elle l’a confiée.", "Code général des collectivités territoriales, L2224-7-1 et L5214-16"],
    ["Assainissement", "égouts, eaux usées, fosse septique, station d’épuration, spanc", "251", "161", "La commune, ou l’intercommunalité à qui elle l’a confié.", "Code général des collectivités territoriales, L2224-8 et L5214-16"],
    ["Gestion des milieux aquatiques et prévention des inondations", "gemapi, rivière, digue, digues, entretien des berges", "253", "161", "L’intercommunalité.", "Code général des collectivités territoriales, L5214-16"],
    ["Voirie", "rues, routes, trottoirs, nids de poule, chemins", "241,242", "151,152,153", "Rues : la commune, ou l’intercommunalité. Routes départementales : le Département.", "Code de la voirie routière, L141-8 et L131-2"],
    ["Transport scolaire", "car scolaire, bus scolaire, ramassage scolaire, cars", "245", "154", "La Région, ou l’autorité locale chargée des transports.", "Code des transports, L3111-7"],
    ["Plan local d’urbanisme", "plu, plui, zonage, terrain constructible", "231", "173", "L’intercommunalité, ou la commune quand elle l’a gardé.", "Code de l’urbanisme, L153-8"],
    ["Autorisations d’urbanisme", "permis, permis de construire, déclaration préalable, clôture, abri de jardin", "232", "", "Le maire, dans les communes qui ont un plan local d’urbanisme.", "Code de l’urbanisme, L422-1"],
    ["État civil", "naissance, mariage, décès, livret de famille, acte de naissance", "201", "", "La commune. Le maire et les adjoints sont officiers d’état civil.", "Code général des collectivités territoriales, L2122-32"],
    ["Cimetières et opérations funéraires", "cimetière, tombe, concession, columbarium", "203", "", "La commune, ou l’intercommunalité compétente.", "Code général des collectivités territoriales, L2223-1"],
    ["Police municipale", "tapage, stationnement gênant, chien dangereux, objets trouvés", "271", "", "Le maire.", "Code général des collectivités territoriales, L2212-1"],
    ["Défense extérieure contre l’incendie", "bornes incendie, borne incendie, poteaux incendie", "272", "175", "La commune.", "Code général des collectivités territoriales, L2225-2"],
    ["Services d’incendie et de secours", "pompiers, sapeurs-pompiers, sdis", "272", "175", "Un établissement public propre à chaque département.", "Code général des collectivités territoriales, L1424-1"],
    ["Halles et marchés", "marché du samedi, marché de plein air, commerçants ambulants, food-truck, droits de place", "282", "", "La commune, après avis des organisations professionnelles.", "Code général des collectivités territoriales, L2224-18"],
    ["Aides aux entreprises", "aide aux commerçants, entreprises, développement économique", "281", "174", "La Région décide des aides. L’intercommunalité gère les zones d’activité.", "Code général des collectivités territoriales, L1511-2 et L5214-16"],
    ["Promotion du tourisme", "office de tourisme, touristes, camping, gîtes", "283", "174", "Compétence partagée. L’office de tourisme relève le plus souvent de l’intercommunalité.", "Code général des collectivités territoriales, L1111-4 et L5214-16"],
    ["Culture", "spectacles, concerts, festival, fête de la musique", "261", "141", "Compétence partagée entre communes, Départements et Régions.", "Code général des collectivités territoriales, L1111-4"],
    ["Sport", "stade, gymnase, clubs, foot", "263", "143", "Compétence partagée entre communes, Départements et Régions.", "Code général des collectivités territoriales, L1111-4"],
    ["Lecture publique", "bibliothèque, médiathèque, livres", "262", "142", "Chaque collectivité a la sienne. Le Département a une bibliothèque qui aide les autres.", "Code du patrimoine, L330-1"],
    ["Archives départementales", "archives, vieux papiers, généalogie", "", "144", "Le Département.", "Code du patrimoine, L212-8"],
  ];
  /* ---------- les sigles : ce qu'ils veulent dire, et où va la pièce ---------- */
  var SIGLES = [
    ["cctp", "Cahier des clauses techniques particulières", "ce que l’entreprise doit faire, dans un marché", "042"],
    ["ccap", "Cahier des clauses administratives particulières", "les règles du marché : délais, paiements, pénalités", "042"],
    ["ae", "Acte d’engagement", "la pièce signée par l’entreprise, dans un marché", "042"],
    ["bpu", "Bordereau des prix unitaires", "la liste des prix d’un marché", "042"],
    ["dqe", "Détail quantitatif estimatif", "les quantités prévues, pour comparer les offres", "041"],
    ["dpgf", "Décomposition du prix global et forfaitaire", "le détail d’un prix fixé d’avance", "042"],
    ["rc", "Règlement de la consultation", "les règles pour répondre à un marché", "041"],
    ["dce", "Dossier de consultation des entreprises", "tout ce qui est remis aux entreprises", "041"],
    ["aapc", "Avis d’appel public à la concurrence", "l’annonce d’un marché", "041"],
    ["mapa", "Marché à procédure adaptée", "un marché passé selon des règles plus souples", "042"],
    ["cao", "Commission d’appel d’offres", "elle choisit l’entreprise pour les plus gros marchés", "041"],
    ["rao", "Rapport d’analyse des offres", "la comparaison des offres reçues", "041"],
    ["os", "Ordre de service", "la consigne donnée à l’entreprise", "042"],
    ["dgd", "Décompte général et définitif", "le compte final d’un marché de travaux", "042"],
    ["doe", "Dossier des ouvrages exécutés", "les plans et notices remis à la fin du chantier", "072"],
    ["diuo", "Dossier d’intervention ultérieure sur l’ouvrage", "la sécurité des futurs travaux d’entretien", "072"],
    ["dsp", "Délégation de service public", "un service confié à une entreprise", "042"],
    ["dob", "Débat d’orientation budgétaire", "la discussion avant le vote du budget", "031"],
    ["rob", "Rapport d’orientation budgétaire", "le document qui prépare cette discussion", "031"],
    ["bp", "Budget primitif", "le budget voté pour l’année", "031"],
    ["bs", "Budget supplémentaire", "le budget ajusté en cours d’année", "031"],
    ["dm", "Décision modificative", "un changement du budget en cours d’année", "031"],
    ["cfu", "Compte financier unique", "le bilan financier de l’année", "031"],
    ["ppi", "Plan pluriannuel d’investissement", "les investissements prévus sur plusieurs années", "031"],
    ["fctva", "Fonds de compensation pour la TVA", "le remboursement d’une partie de la TVA payée", "034"],
    ["dgf", "Dotation globale de fonctionnement", "la principale aide de l’État", "034"],
    ["detr", "Dotation d’équipement des territoires ruraux", "une aide de l’État pour investir", "033"],
    ["dsil", "Dotation de soutien à l’investissement local", "une aide de l’État pour investir", "033"],
    ["rib", "Relevé d’identité bancaire", "les coordonnées d’un compte", "032"],
    ["duerp", "Document unique d’évaluation des risques professionnels", "les risques au travail et les réponses prévues", "055"],
    ["rifseep", "Régime indemnitaire des agents", "la part de primes liée au poste et à l’engagement", "052"],
    ["cst", "Comité social territorial", "l’instance où siègent les représentants du personnel", "056"],
    ["cnfpt", "Centre national de la fonction publique territoriale", "l’organisme qui forme les agents", "054"],
    ["epi", "Équipement de protection individuelle", "casque, gants, chaussures", "055"],
    ["dia", "Déclaration d’intention d’aliéner", "l’annonce d’une vente à la mairie", "232"],
    ["cu", "Certificat d’urbanisme", "les règles qui s’appliquent à un terrain", "232"],
    ["dp", "Déclaration préalable", "l’autorisation pour de petits travaux", "232"],
    ["pc", "Permis de construire", "l’autorisation pour construire", "232"],
    ["padd", "Projet d’aménagement et de développement durables", "le projet politique du plan local d’urbanisme", "231", "173"],
    ["oap", "Orientation d’aménagement et de programmation", "ce qui est prévu sur un secteur du plan local d’urbanisme", "231", "173"],
    ["scot", "Schéma de cohérence territoriale", "le plan d’urbanisme d’un bassin de vie", "231", "173"],
    ["zac", "Zone d’aménagement concerté", "un quartier aménagé par la collectivité", "233", "173"],
    ["pcs", "Plan communal de sauvegarde", "qui fait quoi en cas de crise", "272", "175"],
    ["dicrim", "Document d’information communal sur les risques majeurs", "ce que les habitants doivent savoir", "272", "175"],
    ["deci", "Défense extérieure contre l’incendie", "les points d’eau pour les pompiers", "272", "175"],
    ["dict", "Déclaration d’intention de commencement de travaux", "elle évite de toucher un réseau enterré", "242", "153"],
    ["rodp", "Redevance d’occupation du domaine public", "ce que paient les réseaux et les terrasses", "032"],
    ["tlpe", "Taxe locale sur la publicité extérieure", "la taxe sur les enseignes et les panneaux", "242"],
    ["pedt", "Projet éducatif territorial", "le temps de l’enfant autour de l’école", "212"],
    ["pai", "Projet d’accueil individualisé", "les précautions pour un enfant malade ou allergique", "212"],
    ["alsh", "Accueil de loisirs sans hébergement", "le centre de loisirs", "214"],
    ["rpe", "Relais petite enfance", "le lieu d’appui aux assistantes maternelles", "213"],
    ["ctg", "Convention territoriale globale", "l’accord avec la caisse d’allocations familiales", "213"],
    ["rpqs", "Rapport sur le prix et la qualité du service", "le bilan annuel de l’eau ou des déchets", "251"],
    ["spanc", "Service public d’assainissement non collectif", "le contrôle des fosses septiques", "251"],
    ["gemapi", "Gestion des milieux aquatiques et prévention des inondations", "les rivières et les digues", "253", "161"],
    ["teom", "Taxe d’enlèvement des ordures ménagères", "elle finance la collecte des déchets", "252"],
    ["clect", "Commission locale d’évaluation des charges transférées", "elle chiffre ce qui passe à l’intercommunalité", "291"],
    ["pvd", "Petites villes de demain", "un programme de l’État pour les centres-villes", "233"],
    ["pcaet", "Plan climat-air-énergie territorial", "le plan d’action pour le climat", "254", "164"],
  ];
  var sansApostrophe = (t) => formeDe(t).filter((m) => !/^(de|du|des|d|l|la|le|les|un|une|au|aux)$/.test(m)).join(" "),
    INDEX_SAVOIR = null,
    coteDepartement = () => !lePlan().par.has("211") && lePlan().par.has("131"),
    codesDe = (x3) => (coteDepartement() ? x3[3] : x3[2]).split(",").filter((c) => lePlan().par.has(c));
  /* ce que l'outil sait d'un mot : le sigle, le mot officiel, qui en est chargé */
  function savoirDe(t) {
    if (!universAllume()) return null;
    if (!INDEX_SAVOIR) {
      INDEX_SAVOIR = new Map();
      for (let x3 of MISSIONS) [x3[0], ...x3[1].split(",")].forEach((m, k) => INDEX_SAVOIR.has(sansApostrophe(m)) || INDEX_SAVOIR.set(sansApostrophe(m), { x3, courant: k > 0 }));
    }
    let p = plierMot(t),
      sigle = SIGLES.find((x3) => x3[0] === p || sansApostrophe(x3[1]) === sansApostrophe(t)),
      m = INDEX_SAVOIR.get(sansApostrophe(t));
    if (!sigle && !m) return null;
    return { sigle: sigle && { court: sigle[0], long: sigle[1], dit: sigle[2], code: [coteDepartement() && sigle[4], sigle[3]].filter(Boolean).find((c) => lePlan().par.has(c)) || "" }, mission: m && { code: codesDe(m.x3)[0] || "", nom: m.x3[0], qui: m.x3[4], ref: m.x3[5], courant: m.courant } };
  }
  function lignesSavoir(t) {
    let x3 = savoirDe(t);
    if (!x3) return null;
    let l = [];
    x3.sigle && l.push(el("p", {}, el("strong", { texte: (/^[a-z]+$/.test(x3.sigle.court) ? x3.sigle.court.toUpperCase() : x3.sigle.court) + " : " }), x3.sigle.long.charAt(0).toLowerCase() + x3.sigle.long.slice(1) + ", " + x3.sigle.dit + "."));
    x3.mission && x3.mission.courant && l.push(el("p", {}, el("strong", { texte: "Dans les actes : " }), "« " + x3.mission.nom.charAt(0).toLowerCase() + x3.mission.nom.slice(1) + " »."));
    x3.mission && l.push(el("p", {}, el("strong", { texte: "Qui s’en charge ? " }), x3.mission.qui, el("small", { texte: x3.mission.ref + ", au " + RELEVE_DROIT + "." })));
    return el("div", { classe: "savoir-rang" }, l);
  }

  /* ---------- le pouls du dossier : les sujets présents, et ceux qui montent ----------
     On compte des fichiers et leurs dates, jamais le travail de quelqu'un. */
  var UN_AN = 365.25 * 864e5;
  function prendrePouls(l, P2, incertain = !1) {
    let sujets = new Map(),
      dates = l.filter((f) => f.genre !== "logiciel" && f.quoi !== "libre").map((f) => f.t || 0).filter((t) => t > 0 && t < Date.now() + 864e5),
      fin = dates.reduce((a, b) => Math.max(a, b), 0),
      tout = { r: 0, a: 0 },
      total = 0;
    for (let r of P2.rubriques)
      for (let x3 of r.lignes)
        for (let i2 of x3.fichiers) {
          let f = l[i2];
          if (!f || f.quoi === "libre") continue;
          sujets.has(r.code) || sujets.set(r.code, { code: r.code, n: 0, r: 0, a: 0 });
          let s = sujets.get(r.code),
            age = f.t ? fin - f.t : 1 / 0;
          (s.n++, total++);
          age < UN_AN ? (s.r++, tout.r++) : age < 2 * UN_AN && (s.a++, tout.a++);
        }
    /* un sujet monte s'il a nettement plus de pièces que l'année d'avant, et plus vite que l'ensemble du dossier */
    let rythme = tout.a ? tout.r / tout.a : 0,
      fiable = !incertain && tout.a >= 5;
    let s = [...sujets.values()].map((x3) => ({ ...x3, monte: fiable && x3.r >= 5 && x3.r >= 1.5 * Math.max(1, x3.a) && x3.r / Math.max(1, x3.a) >= 1.25 * rythme })).sort((a, b) => b.n - a.n || (a.code < b.code ? -1 : 1));
    return { sujets: s, total, fin, fiable, montent: s.filter((x3) => x3.monte).sort((a, b) => b.r / Math.max(1, b.a) - a.r / Math.max(1, a.a)) };
  }
  /* les missions disent mieux le dossier que ses factures */
  var estMission = (x3) => (x3.code >= "10" && x3.code < "90" ? 1 : 0),
    poulsDuConstat = () => (S2.P && S2.P.rubriques.length ? prendrePouls(S2.l, S2.P, !!(S2.A && S2.A.incertain)) : null),
    minuscule = (t) => (/^[A-ZÉÈÀ][a-zéèêàâîôûç’]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t),
    enListe = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]);
  function lignePouls() {
    let p = S2.fini && poulsDuConstat();
    if (!p) return null;
    let noms = [...p.sujets].sort((a, b) => estMission(b) - estMission(a)).slice(0, 3).map((x3) => nomRubrique(x3.code));
    return el(
      "button",
      { type: "button", classe: "ligne-pouls", id: "vers-pouls", "data-cle": "pouls", "aria-current": S2.choisi === "pouls" ? "true" : null, surclick: () => (choisir("pouls", !0), $("droite").focus({ preventScroll: !0 })) },
      dessinPouls(),
      el("span", {}, el("strong", { texte: "Le pouls du dossier" }), el("small", { texte: noms.join(" · ") + "." + (p.montent.length ? " En hausse : " + (p.montent.slice(0, 2).map((x3) => minuscule(nomRubrique(x3.code))).join(" · ")) + "." : "") })),
    );
  }
  function dessinPouls() {
    let s = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      t = document.createElementNS("http://www.w3.org/2000/svg", "path");
    (s.setAttribute("viewBox", "0 0 40 24"), s.setAttribute("aria-hidden", "true"), s.setAttribute("class", "trait-pouls"), t.setAttribute("d", "M2 13h8l3-6 5 13 5-17 4 10h11"), s.append(t));
    return s;
  }
  function changerUnivers(v) {
    ((modeUnivers = v), memoire.ecrire("univers", v), S2.choix && (S2.choix = Object.fromEntries(Object.entries(S2.choix).filter((x3) => lePlan().par.has(x3[1])))), S2.mission && !lePlan().par.has(S2.mission) && (S2.mission = null));
    (planDuConstat(), relierCatalogue(), gauche(), droite(!1));
    let b = $("univers-" + v);
    b && b.focus({ preventScroll: !0 });
    annoncer(universAllume() ? "Univers collectivités allumé." : "Univers collectivités éteint.");
  }
  function blocUnivers() {
    let u = S2.U || { allume: !0, mots: [], type: "" },
      on = universAllume(),
      m = lireMode(),
      vus = enListe(u.mots.slice(0, 5));
    return el(
      "section",
      { classe: "univers" + (on ? " allume" : ""), "aria-label": "Univers collectivités" },
      el("h3", {}, el("i", { "aria-hidden": "true" }), "Univers collectivités : " + (on ? "allumé" : "éteint")),
      el("p", {
        texte: m === "oui" && UNIVERS_DEPART === "oui"
          ? "Allumé d’office : cet outil est celui d’une collectivité." + (u.mots.length ? " Dans ce dossier : " + vus + "." : "")
          : u.allume
          ? "Ce dossier ressemble à celui d’" + (u.type ? QUI_EST[u.type] : "une collectivité") + ". Reconnu à : " + vus + "."
          : u.mots.length
            ? "Trop peu d’indices pour reconnaître une collectivité. Seulement : " + vus + "."
            : "Rien, dans les noms, ne dit que ce dossier vient d’une collectivité.",
      }),
      on ? null : el("p", { classe: "note", texte: "Restent les neuf dossiers communs. Les durées de conservation sont celles des archives publiques : à vérifier ailleurs." }),
      segments("", [["auto", "Automatique"], ["oui", "Allumé"], ["non", "Éteint"]], m, changerUnivers, "univers"),
    );
  }
  function panneauPouls() {
    let p = poulsDuConstat(),
      max2 = Math.max(1, ...p.sujets.map((x3) => x3.n)),
      ligne3 = (x3) => {
        let m = universAllume() && MISSIONS.filter((y) => codesDe(y).includes(x3.code))[0];
        return el(
          "li",
          { classe: x3.monte ? "monte" : "" },
          el("div", { classe: "nom-pouls" }, el("strong", { texte: nomRubrique(x3.code) }), el("span", { texte: pluriel(x3.n, "fichier", "fichiers") })),
          el("div", { classe: "barre-pouls", "aria-hidden": "true" }, el("i", { style: "width:" + Math.max(2, (100 * x3.n) / max2) + "%" })),
          x3.monte ? el("p", { classe: "hausse" }, el("b", { texte: "En hausse. " }), nb3(x3.r) + " en un an, " + nb3(x3.a) + " l’année d’avant.") : null,
          m ? el("details", { classe: "qui-pouls" }, el("summary", { texte: "Qui s’en charge ?" }), el("p", {}, m[4], el("small", { texte: m[5] + ", au " + RELEVE_DROIT + "." }))) : null,
        );
      };
    return [
      el(
        "header",
        { classe: "tete-constat n0 tete-pouls" },
        el("h2", {}, "Le pouls du dossier"),
        el("p", { texte: "De quoi parle ce dossier, et ce qui y prend de la place depuis un an." }),
      ),
      el(
        "div",
        { classe: "corps-constat corps-pouls" },
        p.montent.length ? el("p", { classe: "resume-pouls" }, el("b", { texte: "En hausse : " }), p.montent.slice(0, 4).map((x3) => minuscule(nomRubrique(x3.code))).join(" · ") + ".") : p.fiable ? el("p", { classe: "resume-pouls", texte: "Aucun sujet ne se détache cette année." }) : el("p", { classe: "resume-pouls", texte: S2.A && S2.A.incertain ? "Les dates viennent d’une copie de serveur : l’outil ne dit pas ce qui monte." : "Trop peu de pièces récentes pour dire ce qui monte." }),
        ...[
          ["Les missions", p.sujets.filter(estMission)],
          ["La vie du service", p.sujets.filter((x3) => !estMission(x3))],
        ].flatMap(([t, l]) =>
          l.length
            ? [
                el("h3", { texte: t }),
                el("ol", { classe: "liste-pouls" }, l.slice(0, 6).map(ligne3)),
                l.length > 6 ? el("details", { classe: "volet" }, el("summary", { texte: "Et " + pluriel(l.length - 6, "autre sujet", "autres sujets") }), el("ol", { classe: "liste-pouls" }, l.slice(6).map(ligne3))) : null,
              ]
            : [],
        ),
        blocUnivers(),
        el("p", { classe: "note", texte: "L’outil compte des fichiers et leurs dates, jamais le travail d’une personne. « Qui s’en charge » donne un repère, pas un avis juridique." }),
      ),
    ];
  }

  /* ==========================================================================
     LES ÉCRANS DU PLAN ET DU CATALOGUE (RG-58 à RG-69) — ajouté en 0.6.0
     Deux lignes de plus dans le constat, au même endroit et avec les mêmes gestes que les autres.
     ========================================================================== */
  var FORMATS_GEO = /^(shp|gpkg|geojson|kml|kmz|gpx|tab|mif|gdb)$/,
    plageAnnees = (s) => {
      let a = [...s].sort();
      return a.length ? (a.length > 1 ? a[0] + " à " + a[a.length - 1] : a[0]) : "";
    },
    planDuConstat = () => {
      S2.fini && !S2.U && (S2.U = reconnaitre(S2.l, S2.racine));
      S2.P =
        S2.fini && S2.l.length
          ? ranger(S2.l, { racine: S2.racine, direction: F2.direction, mission: S2.mission, choix: S2.choix, tableaux: S2.releve || !S2.tableaux.length ? null : S2.tableaux })
          : null;
    },
    geoDuConstat = () =>
      S2.l.filter((f) => FORMATS_GEO.test(f.e) && f.quoi !== "libre" && f.genre !== "logiciel").slice(0, 500).map((f) => ({ racine: S2.racine, chemin: f.c, nom: f.nom, o: f.o || 0, date: f.t || 0 })),
    /* une donnée géographique se décrit comme un tableau, sans colonnes lues */
    geoCommeTableau = (g) => ({ nom: g.nom, chemin: g.chemin, objet: "Données géographiques", lignes: 0, colonnes: 0, cols: [], perso: [], criteres: {}, graves: 0, date: g.date, geo: g }),
    jeuxDuConstat = () => [
      ...S2.tableaux.map((x3) => F2.tableaux.find((y) => y.chemin === x3.chemin)).filter(Boolean),
      ...F2.geo.filter((g) => g.racine === S2.racine).map((g) => ((g.vue = g.vue || geoCommeTableau(g)), (g.vue.cat = g.cat), g.vue)),
    ],
    /* la rubrique du plan entre dans la fiche, sans écraser ce qui a été écrit */
    relierCatalogue = () => {
      if (!S2.P) return;
      let par = new Map(S2.P.rubriques.flatMap((r) => r.lignes.flatMap((x3) => x3.fichiers.map((i2) => [S2.l[i2].c, r.code]))));
      for (let t of jeuxDuConstat()) {
        let c = ficheDe(t, S2.racine);
        c.place = par.get(t.chemin) || c.place || "";
        t.geo && (t.geo.cat = c);
      }
    };

  /* une liste qui pourrait faire foi : un identifiant commun, presque une valeur par ligne */
  var candidates = () =>
    S2.tableaux.flatMap(({ t }) => {
      let code = { Associations: "901", "Marchés et fournisseurs": "901", Organismes: "901", Communes: "902", "Collèges et élèves": "903", Bâtiments: "904" }[t.objet],
        c = t.cols.find((y) => /^(siret|siren|uai|insee)$/.test(y.nature) && y.lignes >= 20 && y.distincts >= y.lignes * 0.9);
      return code && c && lePlan().par.has(code) && !(t.objet !== "Communes" && c.nature === "insee") ? [{ nom: t.nom, code, cle: c.nature.toUpperCase(), lignes: c.lignes }] : [];
    });

  var liensExternes = () => S2.tableaux.filter((x3) => x3.r.generales.some((a) => a.regle === "externe")).length;
  function replanifier(dit) {
    (planDuConstat(), relierCatalogue());
    noterDossier({ A: S2.A, racine: S2.racine, releve: S2.releve, plan: resumerPlan(S2.P, S2.choix) });
    let ouverts = [...document.querySelectorAll("#droite details[open][data-code]")].map((d) => d.dataset.code),
      d = $("droite"),
      y = d ? d.scrollTop : 0;
    (mo(!0), entete(), gauche(), droite(!1));
    document.querySelectorAll("#droite details[data-code]").forEach((x3) => ouverts.includes(x3.dataset.code) && (x3.open = !0));
    (d && (d.scrollTop = y), dit && annoncer(dit));
  }

  function selecteur(valeur2, action, { dit, vide = "", domaines: avecDomaines = !1, id = null }) {
    let s = el(
      "select",
      { classe: "saisie", "aria-label": id ? null : dit, id },
      vide === null ? null : el("option", { value: "", texte: vide }),
      lePlan().domaines.map((d) =>
        el(
          "optgroup",
          { label: nomRubrique(d.code) },
          avecDomaines ? el("option", { value: d.code, texte: "Tout « " + d.nom + " »" }) : null,
          d.rubriques.map((r) => el("option", { value: r.code, texte: nomRubrique(r.code) })),
        ),
      ),
    );
    return ((s.value = valeur2 || ""), s.addEventListener("change", () => action(s.value)), s);
  }
  var tiroirsEnCartes = () =>
      el(
        "ul",
        { classe: "tiroirs-cartes" },
        TIROIRS.map((t, k) => el("li", { classe: "t" + k }, el("strong", { texte: t.nom }), el("span", { texte: t.sert + "." }), voletIA() ? el("small", {}, el("b", { texte: "Et une IA ? " }), t.ia + ".") : null)),
      ),
    barreTiroirs = (r) =>
      el(
        "span",
        { classe: "barre-tiroirs", role: "img", "aria-label": TIROIRS.map((t, k) => (r.t[k] ? t.court + " : " + nb3(r.t[k]) : "")).filter(Boolean).join(", ") },
        r.t.map((n, k) => (n ? el("i", { classe: "t" + k, style: "flex-grow:" + n }) : null)),
      );

  /* une ligne : d'où ça vient, où ça va, et le geste pour en changer */
  function lignePlace(x3) {
    let zone = el("span", { classe: "place-geste" }),
      ouvrirChoix = () => {
        let s = selecteur(x3.code, (v) => {
          (v ? (S2.choix[x3.cle] = v) : delete S2.choix[x3.cle], replanifier(v ? "Rangé dans « " + nomComplet(v) + " »." : "Place retirée."));
        }, { dit: "Place pour " + (x3.origine || "la racine"), vide: x3.sur === 3 ? "Revenir à la proposition" : "Choisir un sous-dossier" });
        (zone.replaceChildren(s), s.focus());
      };
    zone.append(bouton("lien", x3.code ? "Ranger ailleurs" : "Choisir une place", ouvrirChoix, null, { "aria-label": (x3.code ? "Ranger ailleurs : " : "Choisir une place : ") + (x3.origine || "à la racine") }));
    let suite = x3.code ? [...x3.reste, plageAnnees(x3.annees)].filter(Boolean).join(" › ") : "";
    return el(
      "li",
      { classe: "place-ligne" },
      el(
        "span",
        { classe: "fichier-nom" },
        el("strong", { texte: x3.origine ? x3.origine.split("/").join(" › ") : "À la racine" }),
        el("small", { texte: [pluriel(x3.n, "fichier", "fichiers"), volume(x3.o), suite && "garde son nom : " + suite].filter(Boolean).join(", ") }),
        x3.code || x3.piste ? el("small", { classe: "raison s" + x3.sur, texte: raisonDuRang(x3) + (x3.sur === 1 ? ". À relire" : "") }) : null,
      ),
      zone,
    );
  }

  function rubriqueOuvrable(r) {
    let corps = el("div", {}),
      d = el(
        "details",
        { classe: "rubrique", "data-code": r.code },
        el("summary", {}, el("strong", { texte: nomRubrique(r.code) }), r.n > r.t[3] ? barreTiroirs(r) : el("span", { classe: "combien", texte: "terminé" }), el("span", { classe: "combien", texte: nb3(r.n > r.t[3] ? r.n - r.t[3] : r.n) })),
        corps,
      ),
      remplir = () => {
        if (corps.firstChild) return;
        corps.append(
          ...TIROIRS.flatMap((t, k) => {
            let l = r.lignes.filter((x3) => x3.tiroir === k);
            /* ce qui est terminé ne se déplace pas : une phrase suffit */
            if (k === 3 && l.length)
              return [
                el("p", { classe: "tiroir t3" }, el("i"), el("b", { texte: "Terminé" }), " " + pluriel(r.t[3], "fichier reste où il est", "fichiers restent où ils sont")),
                el("p", { classe: "note", texte: l.slice(0, 6).map((x3) => (x3.origine || "À la racine").split("/").join(" › ") + (x3.annees.size ? " (" + plageAnnees(x3.annees) + ")" : "")).join(" · ") + (l.length > 6 ? " · et " + nb3(l.length - 6) + " autres" : "") }),
              ];
            return l.length ? [el("p", { classe: "tiroir t" + k }, el("i"), el("b", { texte: t.nom }), " " + pluriel(r.t[k], "fichier", "fichiers")), el("ul", { classe: "fichiers" }, l.slice(0, 60).map(lignePlace), l.length > 60 ? el("li", { classe: "note", texte: "Et " + nb3(l.length - 60) + " autres dossiers, dans la liste Excel." }) : null)] : [];
          }),
        );
      };
    return (d.addEventListener("toggle", () => d.open && remplir()), d);
  }

  /* RG-73 : le chantier utile. Trois étapes, et le compte de ce qu'il y a vraiment à faire. */
  function etapesDuChantier(P2) {
    let ouverts = P2.rubriques.filter((r) => r.n > r.t[3]).length;
    return el(
      "ol",
      { classe: "etapes-chantier" },
      [
        ["Tout de suite", nb3(ouverts), ouverts > 1 ? "sous-dossiers à créer" : "sous-dossier à créer", "Les nouveaux documents vont au bon endroit. Le mémo est affiché."],
        ["Ensuite", nb3(P2.maintenant.gestes), P2.maintenant.gestes > 1 ? "déplacements à faire" : "déplacement à faire", "Seulement ce qui sert encore : " + pluriel(P2.maintenant.n, "fichier", "fichiers") + ". Un dossier à la fois."],
        ["Sans se presser", nb3(P2.finis.n), P2.finis.n > 1 ? "fichiers qui ne bougent pas" : "fichier qui ne bouge pas", "Rien de neuf depuis trois ans : l’ancien dossier passe en lecture seule."],
      ].map(([quand, n, quoi, detail2]) => el("li", {}, el("span", { classe: "quand", texte: quand }), el("b", { texte: n }), el("strong", { texte: quoi }), el("p", { texte: detail2 }))),
    );
  }
  var missionsDe = (P2) => {
      /* les deux politiques qui pèsent le plus, comptées par grand dossier */
      let poids2 = new Map();
      for (let r of P2.rubriques) r.code >= "10" && r.code < "90" && r.n > r.t[3] && poids2.set(r.code.slice(0, 2), (poids2.get(r.code.slice(0, 2)) || 0) + r.n - r.t[3]);
      let tous = [...poids2.values()].reduce((a, b) => a + b, 0),
        l = new Set([...poids2].filter((x3) => x3[1] >= tous * 0.1).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x3) => x3[0]));
      P2.mission && Number(P2.mission.slice(0, 2)) >= 10 && l.add(P2.mission.slice(0, 2));
      return [...l].sort();
    },
    dossiersDuService = (missions) => lePlan().domaines.map((d) => d.code).filter((c) => c < "10" || missions.includes(c));

  /* le choix du rangement : il refait les propositions, sans toucher aux fichiers */
  function champRangement(apres) {
    if (!aDeuxRangements() || planCharge || !universAllume()) return null;
    return segments("Rangement pensé pour", RANGEMENTS, rangementChoisi(), (v) => {
      (memoire.ecrire("rangement", v), (rangementDit = v), (PLAN = null));
      let p = lePlan();
      if (S2 && S2.fini) ((S2.choix = Object.fromEntries(Object.entries(S2.choix).filter((x3) => p.par.has(x3[1])))), (S2.mission = null), planDuConstat(), relierCatalogue());
      apres();
    }, "rangement");
  }
  function panneauPlan() {
    let P2 = S2.P,
      dl = (t, n, f, type, classe = "bouton", id = null) =>
        bouton(classe, t, () => (telecharger(n + (n === "Ou ranger" ? "" : " " + nomSur(S2.racine, 40)) + { [WORD2]: ".docx", [CSV]: ".csv", "application/zip": ".zip", "text/html": ".html" }[type], f(), type), annoncer("C’est prêt, dans les téléchargements.")), "baisser", { id }),
      parDomaine = lePlan().domaines.map((d) => ({ d, l: P2.rubriques.filter((r) => r.code.slice(0, 2) === d.code).sort((a, b) => b.n - b.t[3] - (a.n - a.t[3])) })).filter((x3) => x3.l.length),
      entrees = [...P2.avant.entrees.values()].sort((a, b) => b.n - a.n),
      utiles = P2.rubriques.filter((r) => r.n > r.t[3]).map((r) => r.code);
    return [
      el(
        "header",
        { classe: "tete-constat n1" },
        el("h2", {}, el("b", { texte: nb3(P2.maintenant.gestes) }), (P2.maintenant.gestes > 1 ? " déplacements" : " déplacement") + " pour tout ranger, le reste ne bouge pas"),
        el("p", { texte: "Le même rangement pour toute l’administration : neuf dossiers communs à tous, et ceux de la mission, un ou deux." }),
        el(
          "p",
          { classe: "faire" },
          el("b", { texte: "Que faire ? " }),
          "Relire les propositions" + (P2.adecider.n ? ", décider pour " + pluriel(P2.adecider.n, "fichier", "fichiers") : "") + ", puis suivre les trois étapes. L’outil ne déplace rien.",
        ),
        el(
          "div",
          { classe: "actions" },
          dl("Le plan de rangement (Word)", "Ou tout ranger", () => planProposeWord({ racine: S2.racine, P: P2, candidates: candidates(), liens: liensExternes(), version: X2.version }), WORD2, "bouton principal", "plan-word"),
          dl("Les dossiers vides (zip)", "Dossiers vides", () => dossiersVides(utiles.length ? utiles : P2.rubriques.map((r) => r.code)), "application/zip", "bouton", "plan-zip"),
          dl("La liste, fichier par fichier (Excel)", "Qui va ou", () => correspondanceCsv(S2.l, P2, S2.racine), CSV, "bouton", "plan-csv"),
        ),
      ),
      el(
        "div",
        { classe: "corps-constat corps-plan" },
        etapesDuChantier(P2),
        P2.proteger.length
          ? el(
              "p",
              { classe: "note", id: "a-proteger" },
              el("b", { texte: "Avant de ranger : " }),
              "vérifier qui peut ouvrir " + P2.proteger.slice(0, 4).map((x3) => "« " + x3.chemin.split("/").pop() + " »").join(", ") + (P2.proteger.length > 4 ? " et " + pluriel(P2.proteger.length - 4, "autre dossier", "autres dossiers") : "") + ".",
            )
          : null,
        S2.A && S2.A.incertain ? el("p", { classe: "note", texte: "Beaucoup de fichiers portent la date d’une copie de serveur : ce compte est à vérifier avec le service." }) : null,
        champRangement(() => (replanifier("Propositions refaites."), $("rangement-" + rangementChoisi()).focus({ preventScroll: !0 }))),
        el(
          "div",
          { classe: "mission" },
          el("label", { for: "mission", texte: "Mission de ce dossier" }),
          selecteur(P2.mission, (v) => ((S2.mission = v), replanifier("Propositions refaites.")), { id: "mission", vide: "Plusieurs missions, ou aucune", domaines: !0 }),
          el("small", { classe: "discret", texte: "Elle sert quand rien d’autre ne dit où ranger." + (S2.mission === null && P2.mission ? (P2.missionVue === "dossiers" ? " Lue dans les noms des sous-dossiers : à vérifier." : " Lue dans le nom du dossier.") : "") }),
        ),
        el(
          "div",
          { classe: "face-plan" },
          el(
            "section",
            { classe: "aujourdhui", "aria-label": "Aujourd’hui" },
            el("h3", { texte: "Aujourd’hui" }),
            entrees.some((e) => e.vague) ? el("p", { classe: "note", texte: "Barré : un nom qui ne dit rien." }) : null,
            el(
              "ul",
              {},
              entrees.slice(0, 14).map((e) => el("li", { classe: e.vague ? "vague" : "" }, el("span", { texte: e.nom || "À la racine, en vrac" }), el("small", { texte: nb3(e.n) }))),
              entrees.length > 14 ? el("li", { classe: "discret", texte: "Et " + nb3(entrees.length - 14) + " autres" }) : null,
            ),
          ),
          el(
            "section",
            { classe: "propose", "aria-label": "Demain" },
            el("h3", { texte: "Demain" }),
            parDomaine.length ? el("ul", { classe: "legende-tiroirs", "aria-label": "Les quatre tiroirs" }, TIROIRS.map((t, k) => el("li", { classe: "t" + k }, el("i"), t.court))) : null,
            parDomaine.length
              ? parDomaine.map(({ d, l }) => el("div", { classe: "domaine-plan" + (l.some((r) => r.n > r.t[3]) ? "" : " eteint-doux") }, el("h4", {}, el("span", { texte: nomRubrique(d.code) }), d.reserve ? el("small", { classe: "reserve", texte: "Accès réservé" }) : null), l.map(rubriqueOuvrable)))
              : el("p", { texte: "Aucun mot n’a été reconnu. Choisir la mission ci-dessus." }),
          ),
        ),
        P2.decider.length
          ? el(
              "section",
              { classe: "a-decider" },
              el("h3", { texte: "À décider ensemble : " + pluriel(P2.adecider.n, "fichier", "fichiers") }),
              el("p", { classe: "discret", texte: "Ni le nom ni le dossier ne disent ce que c’est." }),
              el("ul", { classe: "fichiers" }, P2.decider.slice(0, 60).map(lignePlace)),
              P2.decider.length > 60 ? el("p", { classe: "note", texte: "Et " + nb3(P2.decider.length - 60) + " autres dossiers, dans la liste Excel." }) : null,
            )
          : null,
        ...(P2.doubles.length
          ? [
              el("h3", { texte: "Le même sujet, à plusieurs endroits" }),
              el("p", { classe: "discret", texte: "Deux dossiers portent le même nom dans deux équipes. Choisir celui qui continue, puis réunir." }),
              el("ul", { classe: "fichiers", id: "memes-sujets" }, P2.doubles.slice(0, 12).map((x3) => el("li", { classe: "place-ligne" }, el("span", { classe: "fichier-nom" }, el("strong", { texte: x3.nom }), x3.ou.slice(0, 4).map((y) => el("small", { texte: y.chemin.split("/").join(" › ") + ", " + pluriel(y.n, "fichier", "fichiers") })))))),
            ]
          : []),
        ...(P2.territoires.length
          ? [
              el("h3", { texte: "Le même territoire, dans plusieurs sujets" }),
              el("p", { classe: "discret", texte: "C’est normal : le sujet d’abord, le territoire ensuite. Mais son nom doit s’écrire partout de la même façon, sinon personne ne fait le lien." }),
              el("ul", { classe: "fichiers", id: "memes-territoires" }, P2.territoires.slice(0, 20).map((x3) => el("li", { classe: "place-ligne" }, el("span", { classe: "fichier-nom" }, el("strong", { texte: x3.noms.join("  /  ") }), el("small", { texte: pluriel(x3.ou.length, "endroit", "endroits") + (x3.noms.length > 1 ? ", " + pluriel(x3.noms.length, "écriture", "écritures") : "") }))))),
            ]
          : []),
        ...(candidates().length
          ? [
              el("h3", { texte: "Des listes qui pourraient faire foi" }),
              el("p", { classe: "discret", texte: "D’autres directions en ont besoin. Une seule liste fait foi, sur décision. Sa place est alors dans « " + nomRubrique("90") + " »." }),
              el("ul", { classe: "fichiers" }, candidates().map((x3) => el("li", { classe: "place-ligne" }, el("span", { classe: "fichier-nom" }, el("strong", { texte: x3.nom }), el("small", { texte: pluriel(x3.lignes, "ligne", "lignes") + ", avec un numéro " + x3.cle }))))),
            ]
          : []),
        el(
          "section",
          { classe: "adopter" },
          el("h3", { texte: "Pour que chacun s’y retrouve" }),
          el("p", { texte: "Rien à apprendre par cœur : une page à afficher, et une page où taper un mot pour savoir où ranger." }),
          el(
            "div",
            { classe: "actions" },
            dl("Le mémo à afficher (Word)", "Memo ou ranger", () => memoWord({ service: S2.racine, domaines: dossiersDuService(missionsDe(P2)), version: X2.version }), WORD2, "bouton", "memo"),
            dl("La page « Où ranger ? » pour les agents", "Ou ranger", () => outilAvecPlan(lePlan().origine, { service: S2.racine, missions: missionsDe(P2) }), "text/html", "bouton", "page-agents"),
            bouton("lien", "Voir tout le plan commun", planCommun, null, { id: "voir-plan" }),
          ),
        ),
        el("h3", { texte: "Partout, les mêmes quatre tiroirs" }),
        tiroirsEnCartes(),
        el("p", {
          classe: "note",
          texte:
            (P2.horsplan.n ? pluriel(P2.horsplan.n, "fichier en trop est à supprimer", "fichiers en trop sont à supprimer") + " d’abord. " : "") +
            (P2.longs ? pluriel(P2.longs, "emplacement serait trop long", "emplacements seraient trop longs") + " pour Windows : raccourcir le nom du dossier. " : "") +
            (P2.apres.profondeur > 6 ? "Des dossiers restent trop profonds : les simplifier au passage. " : "") +
            (liensExternes() ? pluriel(liensExternes(), "tableau dépend", "tableaux dépendent") + " d’un autre : un déplacement casserait ce lien. " : "") +
            "Les places sont proposées par des mots et des règles.",
        }),
      ),
    ];
  }

  /* ---------- le catalogue ---------- */
  function champCat(t, [k, dit, aide2], apres) {
    let c = t.cat,
      id = "cat-" + c.id + "-" + k,
      x3 = Array.isArray(aide2) ? el("select", { classe: "saisie", id }, aide2.map(([v, n]) => el("option", { value: v, texte: n }))) : el("input", { type: "text", classe: "saisie", id, maxlength: "200", placeholder: aide2 });
    ((x3.value = c[k] || ""),
      x3.addEventListener(Array.isArray(aide2) ? "change" : "input", () => {
        ((c[k] = x3.value.trim()), mo(!0), entete(), apres());
      }));
    return el("div", {}, el("label", { classe: "etiquette", for: id, texte: dit }), x3, k === "ia" ? el("small", { classe: "discret", texte: "Proposition : « " + choixDe(USAGES_IA, avisIA(t)[0]) + " ». " + avisIA(t)[1] }) : null);
  }
  function carteCat(t, ouvert, compter) {
    let etat = el("span", { classe: "etat" }),
      alerte = el("p", { classe: "attention", role: "status" }),
      auto = el("div", {}),
      dire3 = () => {
        let m = manques(t.cat).length;
        ((etat.className = "etat " + (m ? "preparer" : "pret")),
          (etat.textContent = m ? pluriel(m, "réponse à écrire", "réponses à écrire") : "Complète"),
          (alerte.textContent = alerteCat(t)),
          (alerte.hidden = !alerte.textContent),
          auto.replaceChildren(
            el(
              "dl",
              { classe: "fiche-cat" },
              elementsCat(t, { direction: F2.direction, redacteur: F2.redacteur, date: F2.date, racine: S2 ? S2.racine : "" })
                .filter((e) => !e[3])
                .flatMap(([n, v]) => [el("dt", { texte: n }), el("dd", { texte: v || "À préciser" })]),
            ),
          ),
          compter());
      },
      d = el(
        "details",
        { classe: "groupe-constat", open: ouvert, "data-code": t.cat.id },
        el("summary", {}, el("strong", { texte: t.nom }), etat, el("small", { texte: t.chemin.split("/").slice(0, -1).join(" › ") || "À la racine" })),
        el(
          "div",
          {},
          el("div", { classe: "deux-champs" }, A_ECRIRE.filter(([k]) => k !== "ia" || voletIA()).map((q) => champCat(t, q, dire3))),
          alerte,
          el("details", { classe: "dossier-sommaire" }, el("summary", {}, "Ce que l’outil a rempli"), auto),
        ),
      );
    return (dire3(), d);
  }
  function panneauCatalogue() {
    let jeux = jeuxDuConstat(),
      titre3 = el("h2", {}),
      compter = () => {
        let n = jeux.filter((t) => !estComplete(t)).length;
        titre3.replaceChildren(el("b", { texte: n ? nb3(n) : nb3(jeux.length) }), n ? (n > 1 ? " fiches de catalogue à compléter" : " fiche de catalogue à compléter") : jeux.length > 1 ? " fiches de catalogue complètes" : " fiche de catalogue complète");
        let b = document.querySelector('[data-cle="catalogue"]');
        b && (b.querySelector("b").textContent = nb3(n || jeux.length));
      },
      cartes = jeux.slice(0, GROUPES).map((t, i2) => carteCat(t, !i2, compter));
    compter();
    return [
      el(
        "header",
        { classe: "tete-constat n1" },
        titre3,
        el("p", { texte: "Une fiche dit ce que contient une donnée, qui en répond et qui peut s’en servir. C’est la méthode INSPIRE des données géographiques, étendue à tous les tableaux." }),
        el("p", { classe: "faire" }, el("b", { texte: "Que faire ? " }), "L’outil remplit " + ELEMENTS_AUTO + " lignes. Quatre réponses restent à écrire avec la direction. Sans elles, un collègue ne sait pas s’il peut s’y fier."),
        el(
          "div",
          { classe: "actions" },
          bouton("bouton principal", "Le catalogue (Excel)", () => (telecharger("Catalogue " + nomSur(S2.racine, 40) + ".csv", catalogueInspireCsv([ficheEtGeo(F2, S2.racine)]), CSV), annoncer("C’est prêt, dans les téléchargements.")), "baisser", { id: "cat-csv" }),
          bouton("bouton", "Le catalogue pour les machines (DCAT)", () => (telecharger("Catalogue " + nomSur(S2.racine, 40) + ".jsonld", catalogueDcat([ficheEtGeo(F2, S2.racine)]), "application/ld+json"), annoncer("C’est prêt, dans les téléchargements.")), "baisser", { id: "cat-dcat" }),
        ),
      ),
      el(
        "div",
        { classe: "corps-constat" },
        cartes,
        jeux.length > GROUPES ? el("p", { classe: "note", texte: "Et " + nb3(jeux.length - GROUPES) + " autres, dans le catalogue Excel." }) : null,
        el("p", { classe: "note", texte: "Les réponses partent dans la fiche à réunir. Des fonctions, jamais de noms de personnes." }),
      ),
    ];
  }
  /* les données géographiques rejoignent les tableaux dans les exports */
  var ficheEtGeo = (f, racine = "") => ({
    ...f,
    dossiers: racine ? f.dossiers.filter((d) => d.racine === racine) : f.dossiers,
    tableaux: [...(racine && S2 ? f.tableaux.filter((t) => S2.tableaux.some((x3) => x3.chemin === t.chemin)) : f.tableaux), ...(f.geo || []).filter((g) => !racine || g.racine === racine).map((g) => ({ ...geoCommeTableau(g), cat: g.cat }))],
  });

  /* ---------- le plan commun, en entier ---------- */
  var planCharge = !1;
  async function chargerPlan(l) {
    try {
      let [nom, f] = l[0];
      if (f.size > 2e6) throw new PlanInvalide("Ce fichier est trop volumineux pour un plan.");
      let K = lireClasseur(nom, new Uint8Array(await f.arrayBuffer())),
        p = lirePlan(K.feuilles[0].lignes, "Plan « " + titreDepuisNom(nom.split("/").pop()) + " »");
      ((PLAN = p), (planCharge = p.empreinte !== planInitial.empreinte));
      S2 && S2.fini && ((S2.choix = Object.fromEntries(Object.entries(S2.choix).filter((x3) => p.par.has(x3[1])))), S2.mission && !p.par.has(S2.mission) && (S2.mission = null), planDuConstat(), relierCatalogue());
      (planCommun(), annoncer("Plan chargé : " + p.domaines.length + " grands dossiers, " + toutesLesRubriques().length + " sous-dossiers."));
    } catch (e) {
      e instanceof PlanInvalide || console.warn("Plan illisible :", e && e.message);
      annoncer(e instanceof PlanInvalide ? e.message : "Ce fichier n’est pas un plan reconnu. Partir du plan en Excel, le modifier, puis le recharger.");
    }
  }
  function planCommun() {
    let plan = lePlan(),
      dl = (t, n, f, type, ic = "baisser", id = null) => bouton("bouton", t, () => (telecharger(n, f(), type), annoncer("C’est prêt, dans les téléchargements.")), ic, { id }),
      toutes = plan.domaines.map((d) => d.code).filter((c) => c >= "10" && c < "90");
    page(
      "plan",
      feuille(
        bouton("lien", encours() ? "Revenir au constat" : "Revenir à l’accueil", accueil, "maison"),
        el("h2", { texte: "Le plan de rangement commun" }),
        champRangement(() => (planCommun(), $("rangement-" + rangementChoisi()).focus({ preventScroll: !0 }))),
        champOuRanger(plan.domaines.map((d) => d.code)),
        el("ul", { classe: "principes" }, PRINCIPES.map(([t, d]) => el("li", {}, el("strong", { texte: t }), el("span", { texte: d })))),
        section("Partout, les mêmes quatre tiroirs", tiroirsEnCartes()),
        section("Pour tous les services", cartesDossiers(plan.domaines.filter((d) => d.code < "10"))),
        section("Et celui de la mission", cartesDossiers(plan.domaines.filter((d) => d.code >= "10" && d.code < "90"))),
        section(
          "À part : " + plan.domaines.filter((d) => d.code >= "90").map((d) => d.nom.toLowerCase()).join(", "),
          el("p", { texte: "Une seule liste des communes, des associations, des collèges pour toute l’administration. Tout le monde peut la lire, une seule personne la tient à jour." }),
          cartesDossiers(plan.domaines.filter((d) => d.code >= "90")),
        ),
        section(
          "Vérifier que tout le monde comprend",
          el("p", { texte: "Dix documents à ranger, trois minutes. Si beaucoup d’agents se trompent au même endroit, c’est le plan qu’il faut changer, pas les agents." }),
          el(
            "div",
            { classe: "actions" },
            bouton("bouton principal", "S’entraîner avec dix documents", () => entrainement(plan.domaines.map((d) => d.code)), "coche", { id: "entrainer" }),
            dl("La page « Où ranger ? » pour les agents", "Ou ranger.html", () => outilAvecPlan(plan.origine, { service: "", missions: toutes }), "text/html", "baisser", "commun-agents"),
            choix("lire-essais", "Lire les résultats des agents", lireEssais, { accept: ".csv", ic: "ouvrir" }),
          ),
          el("div", { id: "bilan-essais" }),
        ),
        section(
          "Changer le plan",
          el("p", { texte: "Prendre le plan en Excel, changer les noms, les exemples ou les mots, puis le recharger. Une fois validé, refaire l’outil avec ce plan : tout le monde reçoit le même." }),
          el(
            "div",
            { classe: "actions" },
            dl("Le plan à relire (Word)", "Plan de rangement commun.docx", () => planCommunWord(APP_VERSION), WORD3, "baisser", "commun-word"),
            dl("Le plan à modifier (Excel)", "Plan de rangement commun.csv", planCsv, CSV2, "baisser", "commun-csv"),
            dl("Tous les dossiers vides (zip)", "Rangement dossiers vides.zip", () => dossiersVides(toutesLesRubriques()), "application/zip", "baisser", "commun-zip"),
            choix("charger-plan", "Charger un plan modifié", chargerPlan, { accept: ".csv,.xlsx,.ods", ic: "ouvrir", plusieurs: !1 }),
          ),
          planCharge
            ? el(
                "div",
                { classe: "douce plan-charge" },
                el("p", {}, el("strong", { texte: "Un plan modifié est chargé, pour cette fois seulement." }), " Repère " + plan.empreinte + "."),
                el(
                  "div",
                  { classe: "actions" },
                  bouton("bouton principal", "Refaire l’outil avec ce plan", () => (telecharger("Dossiers au clair.html", outilAvecPlan(plan.origine), "text/html"), annoncer("L’outil est dans les téléchargements. C’est ce fichier qu’il faut partager.")), "baisser", { id: "fabriquer" }),
                  bouton("bouton", "Revenir au plan d’origine", () => ((PLAN = planInitial), (planCharge = !1), S2 && S2.fini && (planDuConstat(), relierCatalogue()), planCommun()), "croix"),
                ),
              )
            : null,
          note(plan.origine + ". Repère du plan : " + plan.empreinte + "."),
          SOURCES_PLAN.map(note),
        ),
      ),
    );
  }

  /* ---------- toutes les directions ---------- */
  function planEnsemble(fiches2) {
    let par = lePlan().domaines.map((d) => ({ d, n: fiches2.map(() => 0) })),
      rang = new Map(par.map((x3, i2) => [x3.d.code, i2])),
      reperes2 = new Set(),
      adecider = 0,
      ailleurs = 0,
      gestes = 0,
      vivants = 0,
      places = 0;
    fiches2.forEach((f, k) =>
      f.dossiers.forEach((d) => {
        if (!d.plan) return;
        reperes2.add(d.plan.plan);
        if (d.plan.plan !== lePlan().empreinte) return void ailleurs++;
        ((gestes += d.plan.maintenant[0]), (vivants += d.plan.maintenant[1]));
        adecider += d.plan.adecider;
        for (let [c, n] of d.plan.rubriques) {
          let i2 = rang.get(c.slice(0, 2));
          i2 !== void 0 && ((par[i2].n[k] += n), (places += n));
        }
      }),
    );
    let jeux = fiches2.map((f) => {
      let l = [...f.tableaux, ...(f.geo || [])];
      return { total: l.length, ok: l.filter(estComplete).length };
    });
    return {
      lignes: par.filter((x3) => x3.n.some(Boolean)),
      communs: par.filter((x3) => x3.n.filter(Boolean).length > 1),
      reperes: [...reperes2],
      adecider,
      ailleurs,
      gestes,
      vivants,
      places,
      jeux,
      total: jeux.reduce((s, x3) => s + x3.total, 0),
      ok: jeux.reduce((s, x3) => s + x3.ok, 0),
    };
  }
  /* cinq chantiers communs, chacun avec son fait, celui qui décide et celui qui fait */
  function chantiers(E) {
    let G = E.plan,
      forts = E.partagees.filter((p) => p.force).length,
      prets = E.usages.filter((u) => u.par.some((p) => p.etat === "pret")).length;
    return [
      ["Ranger partout de la même façon", G.places ? pl(G.gestes, "déplacement", "déplacements") + " à faire pour " + pl(G.vivants, "fichier", "fichiers") + ", " + nb2(G.adecider) + " à décider." : "Aucun dossier étudié pour le moment.", "Direction générale, sur avis des Archives", "Pilotage transversal, un référent par direction"],
      ["Savoir ce qui existe", G.total ? pl(G.ok, "fiche complète", "fiches complètes") + " sur " + nb2(G.total) + "." : "Aucune fiche pour le moment.", "Chaque direction, pour ses données", "Pilotage transversal, avec l’équipe cartographique"],
      ["Garder une seule liste qui fait foi", forts ? pl(forts, "donnée est tenue", "données sont tenues") + " à plusieurs endroits." : "Aucune donnée tenue deux fois n’est prouvée.", "Direction générale, sur proposition des directions", "Directions concernées et DSI"],
      ["Corriger les tableaux", pl(E.fiches.reduce((s, f) => s + f.tableaux.filter((t) => t.graves).length, 0), "tableau donne", "tableaux donnent") + " des résultats faux.", "Chaque direction", "Les agents qui tiennent les tableaux, aidés par le pilotage"],
      ["Décider des usages de l’IA", pl(prets, "usage a", "usages ont") + " ses conditions réunies dans au moins une direction.".replace("ses", prets > 1 ? "leurs" : "ses"), "Direction générale, avis du délégué à la protection des données", "Pilotage transversal, DSI, sécurité numérique"],
    ];
  }
  function sectionsPlanEnsemble(E, D) {
    let G = E.plan,
      maxi = Math.max(1, ...G.lignes.flatMap((x3) => x3.n));
    return [
      section(
        "Le rangement commun : qui tient quoi",
        G.lignes.length
          ? table(
              ["Grand dossier", ...D],
              G.lignes.map((x3) => [nomRubrique(x3.d.code), ...x3.n.map((n) => (n ? el("span", { classe: "case-plan", style: "--k:" + Math.max(8, Math.round((100 * n) / maxi)) + "%" }, nb2(n)) : "–"))]),
              "Fichiers par domaine et par direction",
            )
          : el("p", { texte: "Aucun dossier étudié avec ce plan pour le moment." }),
        G.communs.length ? note("Un grand dossier tenu par plusieurs directions a besoin d’une direction qui veille dessus : " + G.communs.slice(0, 8).map((x3) => x3.d.nom.toLowerCase()).join(", ") + ".") : null,
        G.ailleurs ? el("p", { classe: "attention", texte: pluriel(G.ailleurs, "dossier a suivi un autre plan et n’est pas compté", "dossiers ont suivi un autre plan et ne sont pas comptés") + ". Refaire la lecture avec cette version de l’outil." }) : null,
      ),
      section(
        "Les chantiers communs",
        el("p", { texte: "Cinq chantiers qui dépassent chaque direction. Pour chacun : le fait, qui décide, qui fait." }),
        table(["Chantier", "Ce que montrent les fiches", "Qui décide", "Qui fait"], chantiers(E), "Les chantiers communs"),
        note("Une proposition à discuter. L’outil ne préjuge d’aucune organisation."),
      ),
    ];
  }
  function chapitresPlanWord(E) {
    let G = E.plan,
      w = Math.floor(11200 / Math.max(1, E.fiches.length));
    return [
      inter("Le rangement commun : qui tient quoi"),
      G.lignes.length
        ? tableau([["Grand dossier", 3300], ...E.fiches.map((f) => [f.direction || "Sans nom", w, "droite"])], G.lignes.map((x3) => [nomRubrique(x3.d.code), ...x3.n.map((n) => (n ? nb2(n) : "–"))]))
        : para("Aucun dossier étudié avec ce plan pour le moment."),
      ...(G.communs.length ? [para("Une direction doit veiller sur : " + G.communs.map((x3) => x3.d.nom.toLowerCase()).join(", ") + ".")] : []),
      inter("Les chantiers communs"),
      tableau(
        [
          ["Chantier", 2900],
          ["Ce que montrent les fiches", 4300],
          ["Qui décide", 3600],
          ["Qui fait", 3700],
        ],
        chantiers(E),
      ),
      inter("Le catalogue"),
      para(pl3(G.ok, "fiche complète", "fiches complètes") + " sur " + nb2(G.total) + ". Une fiche complète dit à quoi sert la donnée, qui en répond, son rythme et qui peut la consulter. Ce catalogue aide aussi à tenir le répertoire des principaux documents, à publier chaque année (code des relations entre le public et l’administration, article L322-6)."),
    ];
  }

  var APP_VERSION = "0.2.1",
    PROFIL = JSON.parse($("profil").textContent),
    WORD3 = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    CSV2 = "text/csv;charset=utf-8",
    MAX2 = 8e7,
    ECARTES2 = /^(~\$|\.)/,
    OUVRABLES = /^(pdf|docx?|docm|odt|rtf|xlsx?|xlsm|ods|csv|pptx?|odp|msg|eml|txt|jpe?g|png|gif|tiff?)$/,
    F2 = ficheNeuve(),
    ouverte = !1,
    resultats = [],
    sources = new Map(),
    releves = new Map(),
    fiches = [],
    modifiee = !1,
    travail = null,
    vue = "accueil",
    mo = (f) => {
      f && (modifiee = !0);
    },
    jourIso = () => new Date().toISOString().slice(0, 10),
    noms = () => F2.direction || "La direction";
  function page(nom, ...x3) {
    ((vue = nom),
      arreter(),
      document.body.classList.toggle("au-menage", nom === "fichiers"),
      document.body.classList.toggle("en-cadre", nom === "accueil" || nom === "constat"),
      document.body.classList.remove("lit"),
      $("vue").replaceChildren(...x3.flat().filter(Boolean)),
      window.scrollTo(0, 0),
      entete());
    let h = $("vue").querySelector("h2");
    h && nom !== "accueil" && nom !== "constat" && ((h.tabIndex = -1), h.focus({ preventScroll: !0 }));
  }
  function entete() {
    let la = !!encours();
    (($("b-accueil").hidden = vue === "accueil" && !la),
      ($("b-accueil").lastChild.textContent = la ? "Le constat" : "Accueil"),
      ($("b-direction").hidden = !ouverte),
      ($("b-ensemble").hidden = !fiches.length));
    for (let [id, v] of [
      ["b-accueil", /^(constat|accueil)$/],
      ["b-direction", /^(direction|tableaux|essentielles|sujets|base)$/],
      ["b-ensemble", /^ensemble$/],
    ])
      v.test(vue) ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
    (($("etat-guide").textContent =
      vue === "ensemble"
        ? pluriel(fiches.length, "direction réunie", "directions réunies")
        : ouverte && F2.direction
          ? F2.direction + (modifiee ? ", fiche non enregistrée" : "")
          : "Tout reste sur ce poste"),
      ($("pied-guide").textContent = "Version " + APP_VERSION + " · Outil libre et gratuit, fabriqué avec l’aide d’une IA. Il fonctionne sans IA et sans Internet."));
  }
  var feuille = (...x3) => el("div", { classe: "feuille large" }, x3),
    section = (titre2, ...x3) => el("section", { classe: "etape-prep" }, titre2 ? el("h3", { texte: titre2 }) : null, x3),
    note = (t) => el("p", { classe: "note", texte: t }),
    table = (tetes, lignes, dit) =>
      el(
        "div",
        { classe: "tableau donnees", tabindex: "0", role: "group", "aria-label": dit },
        el(
          "table",
          {},
          el(
            "thead",
            {},
            el(
              "tr",
              {},
              tetes.map((t) => el("th", { scope: "col", texte: t })),
            ),
          ),
          el(
            "tbody",
            {},
            lignes.map((l) =>
              el(
                "tr",
                {},
                l.map((c, i2) => {
                  let x3 = el(i2 ? "td" : "th", { scope: i2 ? void 0 : "row" });
                  return (x3.append(...[].concat(c ?? "").map((y) => (y instanceof Node ? y : String(y)))), x3);
                }),
              ),
            ),
          ),
        ),
      ),
    pastilles = (n, dit) =>
      el(
        "span",
        {
          classe: "niveau" + (dit ? " dit" : ""),
          role: "img",
          "aria-label": n ? "Niveau " + n + " sur 5, " + (dit ? "confirmé" : "proposé") : "À voir en entretien",
        },
        [1, 2, 3, 4, 5].map((i2) => el("i", { classe: i2 <= n ? "plein" : "" })),
      );
  function accueil() {
    if (encours() && vue !== "constat") return afficherConstat();
    let dossier = $("donnees-exemple-dossier") ? bouton("lien", "Essayer avec un dossier inventé", exempleDossier, null, { id: "exemple-dossier" }) : null;
    page(
      "accueil",
      el(
        "div",
        { classe: "cadre depart" },
        el(
          "section",
          { classe: "cadre-gauche", id: "gauche" },
          el(
            "ol",
            { classe: "trois-temps" },
            el(
              "li",
              {},
              choix("dossier", "Choisir un dossier", recevoir, { dossier: !0, classe: "bouton principal grand" }),
              el("p", { classe: "note", texte: "Le navigateur dit « importer ». En réalité, rien ne quitte ce poste." }),
            ),
            el("li", {}, el("h3", { "aria-level": "2", texte: "Nettoyer" }), el("p", { texte: "Une carte guide, arrêt par arrêt." })),
            el("li", {}, el("h3", { "aria-level": "2", texte: "Ranger" }), el("p", { texte: "Le même rangement pour toute l’administration." })),
            el("li", {}, el("h3", { "aria-level": "2", texte: "Révéler les trésors" }), el("p", { texte: "Les données qui rendraient service à d’autres." })),
            el("li", {}, el("h3", { "aria-level": "2", texte: "En parler" }), el("p", { texte: "Avec la direction, sur des faits." })),
          ),
          el(
            "div",
            { classe: "aussi" },
            dossier,
            el(
              "details",
              { classe: "autres" },
              el("summary", { texte: "Autres possibilités" }),
            choix("releve", "Ouvrir un relevé de la DSI", (l) => ouvrirReleves(l), { accept: ".csv", classe: "lien", ic: "" }),
            choix("reprendre", "Reprendre une fiche", (l) => reprendre2(l[0][1]), { accept: ".json,application/json", classe: "lien", ic: "", plusieurs: !1 }),
            bouton("lien", "Réunir les directions", () => reunir2(), null, { id: "p-ensemble" }),
            bouton("lien", "Où ranger ? Voir le plan commun", planCommun, null, { id: "p-plan" }),
            ),
          ),
        ),
        el(
          "article",
          { classe: "cadre-droite promesse", id: "droite" },
          el("h2", { classe: "pourquoi" }, "Moins chercher,", el("br"), "mieux servir."),
          el("p", { classe: "chacun", texte: "Derrière chaque dossier, quelqu’un attend une réponse : un habitant, une commune, un collègue." }),
          el("p", { texte: "Ce que l’équipe y gagne :" }),
          el(
            "ul",
            {},
            ["le bon document, du premier coup", "un collègue absent, et le dossier continue", "les informations des personnes, bien à l’abri"].map((t) => el("li", { texte: t })),
          ),
          el("p", { classe: "suite", texte: "On commence par un dossier. Chacun garde la main : l’outil montre, l’équipe décide." }),
        ),
        el(
          "footer",
          { classe: "cadre-pied" },
          el("span", { texte: "Rien n’est envoyé, rien n’est modifié. L’outil regarde des dossiers, jamais le travail des agents." }),
        ),
      ),
    );
  }
  var decoder = (id) => {
    let t = atob($(id).textContent.trim()),
      o = new Uint8Array(t.length);
    for (let i2 = 0; i2 < t.length; i2++) o[i2] = t.charCodeAt(i2);
    return JSON.parse(strFromU8(gunzipSync(o)));
  };
  function exempleDossier() {
    let x3 = decoder("donnees-exemple-dossier"),
      octets = (t) => {
        let b = atob(t),
          o = new Uint8Array(b.length);
        for (let i2 = 0; i2 < b.length; i2++) o[i2] = b.charCodeAt(i2);
        return o;
      };
    ouvrir(x3.racine, [
      ...x3.fichiers.map(([c, o, m, p, h, scan]) => [
        c,
        { name: c.split("/").pop(), size: o, lastModified: m, dateConnue: p, empreinteConnue: h, scanConnu: scan, connu: !0 },
      ]),
      ...x3.classeurs.map(([c, b, m]) => [c, new File([octets(b)], c.split("/").pop(), { lastModified: m })]),
    ]);
  }
  var outils = {
      page,
      voirFichier,
      version: APP_VERSION,
      direction: () => {
        ((ouverte = !0), direction());
      },
      detail: (t, r) => {
        ((origine = "constat"), detail(t, r));
      },
      changer: () => choix("dossier", "Changer de dossier", recevoir, { dossier: !0, ic: "" }),
      relire: (l) => ((versLaCarte = !0), recevoir(l)),
      nettoyer: (S3) => {
        ((vue = "constat"), fichiers(S3.racine, S3));
      },
      suivre: ({ A, racine, releve, tableaux: T2, plan, geo }) => {
        noterDossier({ A, racine, releve, plan });
        let g = new Map(F2.geo.map((y) => [y.racine + "|" + y.chemin, y]));
        F2.geo = F2.geo.filter((y) => y.racine !== racine).concat((geo || []).map((y) => ({ ...y, cat: (g.get(y.racine + "|" + y.chemin) || {}).cat })));
        for (let { chemin, t, r } of T2) {
          let i2 = F2.tableaux.findIndex((y) => y.chemin === chemin),
            k = resultats.findIndex((y) => y.chemin === chemin);
          (i2 < 0 ? F2.tableaux.push(t) : (F2.tableaux[i2] = { ...t, objet: F2.tableaux[i2].objet || t.objet, cat: F2.tableaux[i2].cat }),
            k < 0 ? resultats.push({ chemin, r }) : (resultats[k] = { chemin, r }));
        }
        ((ouverte = !0), entete());
      },
    },
    origine = "";
  function ouvrir(racine, l, releve = null) {
    if (!releve) {
      let K = separerCote(l);
      ((l = K.reste), (coteLue = K.cote));
    }
    (sources.set(
      racine,
      l.map(([c, f]) => [racine + "/" + c, f]),
    ),
      ouvrirConstat(racine, l, outils, releve));
  }
  var quitter = () => !modifiee || window.confirm("La fiche en cours n’est pas enregistrée. Continuer sans l’enregistrer ?");
  function neuve(f) {
    (arreterConstat(), (F2 = f), (ouverte = !0), (resultats = []), (sources = new Map()), (releves = new Map()), (modifiee = !1), memoireDe("audit"));
  }
  async function reprendre2(f) {
    let x3 = f.size < 6e7 ? relireFiche(await f.text()) : null;
    if (!x3) return annoncer("Ce fichier n’est pas une fiche de cet outil.");
    quitter() && (neuve(x3), direction(), annoncer("Fiche reprise."));
  }
  function exemple() {
    ((fiches = decoder("donnees-exemple")
      .map((x3) => relireFiche(JSON.stringify(x3)))
      .filter(Boolean)),
      reunir2());
  }
  function direction() {
    let V2 = vueDe(F2),
      nom = el("input", { type: "text", classe: "saisie", id: "nom-direction", maxlength: "120", placeholder: "Exemple : Direction des bâtiments" }),
      par = el("input", { type: "text", classe: "saisie", id: "nom-redacteur", maxlength: "120", placeholder: "Exemple : chargée de mission données" });
    ((nom.value = F2.direction),
      (par.value = F2.redacteur),
      nom.addEventListener("input", () => {
        ((F2.direction = nom.value.trim()), mo(!0), entete());
      }),
      par.addEventListener("input", () => {
        ((F2.redacteur = par.value.trim()), mo(!0));
      }));
    let brique = (ic, c, titre2, etat, fait, actions2, liste2) =>
        el(
          "article",
          { classe: "brique" + (fait ? " faite" : "") },
          el(
            "div",
            { classe: "brique-tete" },
            el("span", { classe: "galet vif " + c, "aria-hidden": "true" }, icone(fait ? "coche" : ic)),
            el("div", {}, el("h4", { texte: titre2 }), el("p", { classe: "discret", texte: etat })),
          ),
          liste2 || null,
          el("div", { classe: "actions" }, actions2.filter(Boolean)),
        ),
      dossiers = F2.dossiers.length
        ? el(
            "ul",
            { classe: "fichiers" },
            F2.dossiers.map((d, i2) =>
              el(
                "li",
                { classe: "fichier-ligne" },
                el(
                  "span",
                  { classe: "fichier-nom" },
                  el("strong", { texte: d.racine }),
                  el("small", { texte: pluriel(d.n, "fichier", "fichiers") + ", " + volume(d.o) + (d.source === "releve" ? " · relevé DSI" : "") }),
                ),
                el(
                  "span",
                  { classe: "fichier-actions" },
                  sources.has(d.racine) || releves.has(d.racine) ? bouton("lien", "Voir", () => fichiers(d.racine)) : null,
                  bouton(
                    "lien",
                    "Retirer",
                    () => {
                      (F2.dossiers.splice(i2, 1), mo(!0), direction());
                    },
                    null,
                    { "aria-label": "Retirer " + d.racine },
                  ),
                ),
              ),
            ),
          )
        : null,
      bases = F2.bases.length
        ? el(
            "ul",
            { classe: "fichiers" },
            F2.bases.map((b, i2) =>
              el(
                "li",
                { classe: "fichier-ligne" },
                el(
                  "span",
                  { classe: "fichier-nom" },
                  el("strong", { texte: b.nom }),
                  el("small", { texte: pluriel(b.n, "table", "tables") + ", " + pluriel(b.lignes, "ligne", "lignes") }),
                ),
                el(
                  "span",
                  { classe: "fichier-actions" },
                  bouton("lien", "Voir", () => baseEnDetail(b)),
                  bouton(
                    "lien",
                    "Retirer",
                    () => {
                      (F2.bases.splice(i2, 1), mo(!0), direction());
                    },
                    null,
                    { "aria-label": "Retirer " + b.nom },
                  ),
                ),
              ),
            ),
          )
        : null;
    page(
      "direction",
      feuille(
        el("h2", { texte: F2.direction || "Étudier une direction" }),
        el("p", { texte: "L’outil a relevé les faits. Il reste une heure et demie d’entretien pour les corriger et dire ce qui compte." }),
        el(
          "div",
          { classe: "deux-champs" },
          el("div", {}, el("label", { classe: "etiquette", for: "nom-direction", texte: "Direction" }), nom),
          el("div", {}, el("label", { classe: "etiquette", for: "nom-redacteur", texte: "Étude conduite par (fonction)" }), par),
        ),
        el("p", { classe: "partie", texte: "Ce que l’outil fait tout seul" }),
        el(
          "div",
          { classe: "briques" },
          brique(
            "dossier",
            "c3",
            "Les fichiers et les tableaux",
            F2.dossiers.length || F2.tableaux.length
              ? [
                  F2.dossiers.length && pluriel(F2.dossiers.length, "dossier", "dossiers"),
                  F2.tableaux.length && pluriel(F2.tableaux.length, "tableau lu", "tableaux lus"),
                ]
                  .filter(Boolean)
                  .join(", ")
              : "Choisir un dossier de la direction : copies, versions, durées, puis le contenu des Excel.",
            F2.dossiers.some((d) => d.source === "dossier") || F2.tableaux.length,
            [
              choix("dossier", "Choisir un dossier", recevoir, { dossier: !0, classe: "bouton principal" }),
              choix("tableaux", "Choisir des tableaux", (l) => lancer(l, { tableaux: !0 }), { accept: ".xlsx,.xlsm,.xls,.ods,.csv,.tsv", ic: "tableau" }),
              F2.tableaux.length ? bouton("bouton", "Voir les tableaux", tableaux, "tableau", { id: "voir-tableaux" }) : null,
            ],
            dossiers,
          ),
          brique(
            "serveur",
            "c4",
            "Les relevés de la DSI",
            F2.bases.length || F2.dossiers.some((d) => d.source === "releve")
              ? "Relevé pris en compte"
              : "Serveurs entiers, droits d’accès et bases métiers, sans ouvrir un seul document. Les scripts sont dans le kit.",
            F2.bases.length || F2.dossiers.some((d) => d.source === "releve"),
            [choix("releve", "Ouvrir un relevé", (l) => ouvrirReleves(l), { accept: ".csv", ic: "serveur" })],
            bases,
          ),
        ),
        el("p", { classe: "partie", texte: "Ce qui se fait avec la direction" }),
        el(
          "div",
          { classe: "briques" },
          brique(
            "etoile",
            "c1",
            "Les données essentielles",
            F2.essentielles.length
              ? pluriel(F2.essentielles.length, "donnée décrite", "données décrites")
              : "Cinq à dix données : où est la bonne version, et qui en répond ?",
            F2.essentielles.length && F2.essentielles.every((e) => e.source && e.responsable),
            [bouton("bouton", F2.essentielles.length ? "Compléter" : "Commencer", essentielles, "etoile", { id: "b-essentielles" })],
          ),
          brique(
            "bulle",
            "c0",
            "Les dix sujets",
            V2.repondus ? V2.repondus + " sur 10 confirmés" : "Une question et cinq réponses par sujet. Les constats sont déjà affichés.",
            V2.repondus === 10,
            [
              bouton("bouton", V2.repondus ? "Continuer" : "Commencer", sujets, "bulle", { id: "b-sujets" }),
              bouton(
                "bouton",
                "La trame d’entretien (Word)",
                () => {
                  (telecharger("Entretien donnees " + nomSur(noms()) + ".docx", trameWord(F2, APP_VERSION), WORD3),
                    annoncer("C’est prêt : la trame est dans les téléchargements."));
                },
                "baisser",
              ),
            ],
          ),
        ),
        laFiche(V2),
      ),
    );
  }
  function laFiche(V2) {
    if (!V2.fichiers && !V2.tableaux && !V2.tables && !F2.essentielles.length && !V2.repondus)
      return section("La fiche de la direction", el("p", { texte: "Elle apparaîtra ici dès le premier relevé." }));
    let C = V2.criteres,
      dl = (t, n, f, type) =>
        bouton(
          "bouton",
          t,
          () => {
            (telecharger(n, f(), type), annoncer("C’est prêt : le fichier est dans les téléchargements."));
          },
          "baisser",
        );
    return [
      section(
        "La fiche de la direction",
        el("p", { texte: resumeDirection(F2, V2) }),
        C
          ? el(
              "div",
              { classe: "mesures" },
              Object.entries(CRITERES).map(([k, c]) => mesure2(c.nom, C[k], "Part des " + c.dit + ".")),
            )
          : null,
        C ? note("99 % n’est pas parfait : sur 1 000 cases, il en reste dix à revoir. Le détail est dans les tableaux.") : null,
      ),
      section(
        "Par où commencer",
        V2.plan.length
          ? el(
              "ol",
              { classe: "plan" },
              V2.plan
                .slice(0, 8)
                .map((a) =>
                  el(
                    "li",
                    {},
                    el("div", {}, el("strong", { texte: a.titre }), el("small", { texte: a.ampleur + " · " + a.qui })),
                    el(
                      "span",
                      { classe: "etiquettes" },
                      el("b", { classe: "u" + a.utilite, texte: UTILE[a.utilite] }),
                      el("span", { texte: "Effort " + EFFORT[a.effort].toLowerCase() }),
                    ),
                  ),
                ),
            )
          : el("p", { texte: "Aucune action proposée pour le moment." }),
      ),
      F2.dossiers.some((d) => d.plan)
        ? section(
            "Ce qu’il y a dans les dossiers, selon le rangement commun",
            el(
              "ul",
              { classe: "barres larges" },
              domainesDe(F2).map(([c, n, part]) => el("li", {}, el("span", { texte: nomRubrique(c) }), el("span", { classe: "barre-fine" }, el("i", { style: "width:" + part + "%" })), el("b", { texte: nb2(n) }))),
            ),
            el("div", { classe: "actions" }, encours() && S2.P ? bouton("bouton", "Revoir où tout ranger", () => (afficherConstat(), choisir("plan", !0)), "dossier", { id: "revoir-plan" }) : null, bouton("lien", "Voir tout le plan commun", planCommun)),
          )
        : null,
      section(
        "Les dix sujets",
        el(
          "ul",
          { classe: "sujets" },
          SUJETS.map((s) => {
            let n = V2.niveaux[s.cle];
            return el(
              "li",
              {},
              el("strong", { texte: s.nom }),
              pastilles(n.n, n.dit),
              el("span", { classe: "discret", texte: n.n ? NIVEAUX2[n.n] + (n.dit ? "" : " (proposé)") : "À voir en entretien" }),
            );
          }),
        ),
        note("Rond plein : niveau confirmé avec la direction. Rond clair : niveau proposé par les constats, trois au maximum."),
      ),
      voletIA() ? section(
        "Où l’IA pourrait aider, un jour",
        el("p", { texte: "L’outil n’utilise aucune IA. Il compare l’état des données aux conditions de chaque usage." }),
        el(
          "ul",
          { classe: "fichiers" },
          V2.usages.map((u) =>
            el(
              "li",
              { classe: "fichier-ligne" },
              el(
                "span",
                { classe: "fichier-nom" },
                el("strong", { texte: u.nom }),
                el("small", {
                  texte:
                    u.etat === "avis"
                      ? "Avis du délégué à la protection des données avant tout essai. Cet usage peut être classé à haut risque par le règlement européen."
                      : u.manque.length
                        ? "Manque : " + u.manque.join(" ; ")
                        : u.inconnu.length
                          ? "Pas encore mesuré : " + u.inconnu.join(" ; ")
                          : "Toutes les conditions mesurées sont remplies.",
                }),
              ),
              el("span", { classe: "etat " + u.etat, texte: ETATS2[u.etat] }),
            ),
          ),
        ),
      ) : null,
      section(
        "Enregistrer et partager",
        el("p", {
          texte:
            "La fiche à réunir contient des noms de fichiers et de colonnes et des comptages, jamais le contenu des cases. La garder dans un dossier réservé.",
        }),
        el(
          "div",
          { classe: "actions" },
          el(
            "button",
            { type: "button", classe: "bouton principal", id: "enregistrer", surclick: enregistrer },
            icone("baisser"),
            "Enregistrer la fiche à réunir",
          ),
          dl("La fiche (Word)", "Fiche donnees " + nomSur(noms()) + ".docx", () => ficheWord(F2, APP_VERSION), WORD3),
          F2.tableaux.length || F2.bases.length
            ? dl("Le dictionnaire des données (Excel)", "Dictionnaire des donnees " + nomSur(noms()) + ".csv", () => dictionnaireCsv([F2]), CSV2)
            : null,
          resultats.length ? dl("Les cases à corriger (Excel)", "Cases a corriger " + nomSur(noms()) + ".csv", () => anomaliesCsv(resultats), CSV2) : null,
          F2.direction
            ? bouton(
                "bouton",
                "Étudier une autre direction",
                () => {
                  quitter() && (neuve(ficheNeuve()), fermerConstat(), (ouverte = !1), (vue = ""), accueil());
                },
                "dossier",
                { id: "autre-direction" },
              )
            : null,
          bouton(
            "bouton",
            "Ajouter à la vue d’ensemble",
            () => {
              nommee() &&
                ((fiches = [
                  ...fiches.filter((f) => (!f.exemple || F2.exemple) && plierMot(f.direction) !== plierMot(F2.direction)),
                  relireFiche(JSON.stringify(F2)),
                ]),
                reunir2());
            },
            "grille",
            { id: "b-ajouter" },
          ),
        ),
      ),
    ];
  }
  var domainesDe = (f) => {
    let m = new Map();
    for (let d of f.dossiers) for (let [c, n] of d.plan ? d.plan.rubriques : []) m.set(c.slice(0, 2), (m.get(c.slice(0, 2)) || 0) + n);
    let maxi = Math.max(1, ...m.values());
    return [...m].sort((a, b) => b[1] - a[1]).map(([c, n]) => [c, n, Math.round((100 * n) / maxi)]);
  };
  var mesure2 = (nom, v, dit) =>
    el(
      "div",
      { classe: "mesure" },
      el("div", { classe: "mesure-tete" }, el("strong", { texte: nom }), el("b", { texte: pct(v) })),
      el("div", { classe: "jauge", "aria-hidden": "true" }, el("span", { style: "width:" + (v || 0) + "%" })),
      el("small", { texte: v === null ? "Rien à vérifier." : dit }),
    );
  function nommee() {
    return F2.direction ? !0 : (annoncer("Donner d’abord un nom à la direction."), vue !== "direction" && direction(), $("nom-direction").focus(), !1);
  }
  function enregistrer() {
    nommee() &&
      ((F2.date = Date.now()),
      telecharger("Fiche a reunir " + nomSur(F2.direction) + ".json", JSON.stringify(F2, (k, v) => (k === "vue" ? void 0 : v)), "application/json"),
      (modifiee = !1),
      entete(),
      annoncer("C’est prêt : la fiche est dans les téléchargements."));
  }
  function recevoir(l) {
    let racine = l[0][0].split("/")[0];
    if (/^([a-z]|windows|program files.*|programdata|appdata|users?|utilisateurs?)?$/.test(plierMot(racine)))
      return annoncer("Ce dossier est trop large. Choisir un dossier de travail, pas un disque ni un dossier de Windows.");
    if (!l[0][0].includes("/")) return annoncer("Choisir un dossier entier, pas des fichiers séparés.");
    if (F2.dossiers.length && F2.dossiers.some((d) => d.racine !== racine) && !F2.direction) {
      if (!quitter()) return;
      neuve(ficheNeuve());
    }
    (void 0,
      ouvrir(
        racine,
        l.map(([c, f]) => [c.split("/").slice(1).join("/"), f]).filter((x3) => x3[0]),
      ));
  }
  async function lancer(l, { fichiers: avecF, tableaux: avecT }) {
    ouverte = !0;
    let racine = l[0][0].includes("/") ? l[0][0].split("/")[0] : "";
    if (avecF && racine) {
      sources.set(racine, l);
      let court2 = l.map(([c, f]) => [c.split("/").slice(1).join("/"), f]).filter((x3) => x3[0]);
      (await inventorier(racine, court2), mo(!0));
    }
    if ((avecT && (await analyserTableaux(l.filter(([c]) => TABLEAUX.test(extension(c)) && !ECARTES2.test(c.split("/").pop())))), avecF && !avecT))
      return fichiers(racine);
    avecT ? tableaux() : direction();
  }
  function noterDossier({ A, racine, releve, plan }) {
    let i2 = F2.dossiers.findIndex((x3) => x3.racine === racine),
      ancien = i2 < 0 ? null : F2.dossiers[i2],
      d = resumerDossier(A, racine, releve ? "releve" : "dossier", {
        ...(releve && releve.droits.lus ? { droits: releve.droits } : ancien && ancien.droits ? { droits: ancien.droits } : {}),
        ...(plan ? { plan } : ancien && ancien.plan ? { plan: ancien.plan } : {}),
      });
    i2 < 0 ? F2.dossiers.push(d) : (F2.dossiers[i2] = d);
  }
  async function inventorier(racine, l) {
    let { analyser: analyser2 } = await Promise.resolve(COEUR),
      { auditer: auditer2 } = COEUR;
    noterDossier({ A: auditer2(analyser2(l.map(([c, f]) => ({ c, o: f.size, m: f.lastModified || 0, p: 0, h: "" })))), racine });
  }
  async function analyserTableaux(l) {
    let jeton = {},
      f = $("fond");
    ((travail = jeton),
      f.replaceChildren(
        el("span"),
        el("div", { classe: "jauge", "aria-hidden": "true" }, el("span")),
        bouton("lien", "Arrêter là", () => {
          travail = null;
        }),
      ),
      (f.hidden = !1));
    let illisibles = [],
      dernier = 0,
      vus = 0;
    for (let [c, x3] of l) {
      if (travail !== jeton) break;
      let nom = c.split("/").pop(),
        chemin = c.includes("/") ? c.split("/").slice(1).join("/") : c;
      (performance.now() - dernier > 80 &&
        ((f.firstChild.textContent = "Lecture des tableaux : " + (vus + 1) + " sur " + l.length + " (" + nom + ")"),
        (f.querySelector(".jauge span").style.width = (100 * vus) / l.length + "%"),
        await new Promise((r) => setTimeout(r, 0)),
        (dernier = performance.now())),
        vus++);
      try {
        if (x3.size > MAX2) throw new Illisible("gros", "Trop volumineux");
        let o = new Uint8Array(await x3.arrayBuffer()),
          r = analyserClasseur(nom, lireClasseur(nom, o));
        if (!r.feuilles.length) {
          illisibles.push([chemin, "Aucun tableau reconnu : trop peu de lignes, ou une mise en page libre"]);
          continue;
        }
        let t = resumerTableau(chemin, r, datesInternes(nom, o).modifie || x3.lastModified || 0),
          i2 = F2.tableaux.findIndex((y) => y.chemin === chemin),
          k = resultats.findIndex((y) => y.chemin === chemin);
        (i2 < 0 ? F2.tableaux.push(t) : (F2.tableaux[i2] = { ...t, objet: F2.tableaux[i2].objet || t.objet, cat: F2.tableaux[i2].cat }),
          k < 0 ? resultats.push({ chemin, r }) : (resultats[k] = { chemin, r }));
      } catch (e) {
        (illisibles.push([
          chemin,
          e instanceof Illisible
            ? { protege: "Protégé par un mot de passe", vide: "Fichier vide", gros: "Trop volumineux", ancien: "Format trop ancien" }[e.etat] || e.message
            : "Lecture impossible",
        ]),
          e instanceof Illisible || console.warn("Tableau illisible :", nom, e && e.message));
      }
    }
    ((travail = null),
      (f.hidden = !0),
      (resultats.illisibles = illisibles),
      mo(!0),
      annoncer(
        pluriel(l.length - illisibles.length, "tableau lu", "tableaux lus") +
          (illisibles.length ? ", " + illisibles.length + " écarté" + (illisibles.length > 1 ? "s" : "") : "") +
          ".",
      ));
  }
  async function ouvrirReleves(l) {
    let n = 0,
      dernier = null,
      depuis = vue;
    for (let [nom, f] of l) {
      if (f.size > 1e9) {
        annoncer("« " + nom + " » est trop volumineux : relever le serveur dossier par dossier.");
        continue;
      }
      let r = null;
      try {
        r = lireReleve(new Uint8Array(await f.arrayBuffer()));
      } catch (e) {
        console.warn("Relevé illisible :", e && e.message);
      }
      if (!r) {
        annoncer("« " + nom + " » n’est pas un relevé reconnu.");
        continue;
      }
      (n++,
        r.genre === "base"
          ? r.bases.forEach((b) => {
              let x3 = resumerBase(b),
                i2 = F2.bases.findIndex((y) => y.nom === x3.nom);
              i2 < 0 ? F2.bases.push(x3) : (F2.bases[i2] = x3);
            })
          : (releves.set(r.racine, r),
            (dernier = r),
            noterDossier({ A: COEUR.auditer(COEUR.analyser(r.fichiers, { probable: !0 })), racine: r.racine, releve: r })));
    }
    if (dernier && depuis === "accueil") return ouvrirConstat(dernier.racine, [], outils, dernier);
    n && (mo(!0), (ouverte = !0), direction(), annoncer(pluriel(n, "relevé pris en compte", "relevés pris en compte") + "."));
  }
  function fichiers(racine, C = null) {
    let releve = releves.get(racine),
      l = sources.get(racine),
      prets = {
        page: (x3) => {
          ((vue = "fichiers"),
            document.body.classList.add("au-menage"),
            document.body.classList.remove("en-cadre", "lit"),
            $("vue").replaceChildren(x3),
            window.scrollTo(0, 0),
            entete(),
            x3.querySelector("h2").focus({ preventScroll: !0 }));
        },
        bouton,
        pluriel: (n, a, b) => pluriel(n, a, b),
        annoncer,
        telecharger,
        copier,
        archives: PROFIL.archives || {},
        version: APP_VERSION,
        relire: () => {
          (sources.delete(racine), releves.delete(racine), direction());
        },
        retour: C ? accueil : direction,
        dit: C ? "Revenir au constat" : "",
        suivre: (x3) => {
          (noterDossier(x3), mo(!0));
        },
        voirFichier,
      };
    (arreter(),
      releve
        ? ouvrirMenage(racine, [], prets, releve)
        : l &&
          ouvrirMenage(
            racine,
            l.map(([c, f]) => [c.slice(racine.length + 1), f]).filter((x3) => x3[0]),
            prets,
            null,
            C && C.fini ? C.fichiers.map((f) => ({ ...f })) : null,
          ));
  }
  function voirFichier(f, nom) {
    if (!(f instanceof Blob)) return annoncer("Dans l’exemple, seuls les noms sont là. Avec un vrai dossier, le fichier s’ouvre.");
    let e = extension(nom);
    if (!OUVRABLES.test(e)) return annoncer("Ce type de fichier ne s’ouvre pas depuis l’outil.");
    let u = URL.createObjectURL(f),
      a = el("a", /^(pdf|txt|jpe?g|png|gif)$/.test(e) ? { href: u, target: "_blank", rel: "noopener" } : { href: u, download: nom });
    (document.body.append(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(u), 12e4));
  }
  function tableaux() {
    origine = "";
    let l = [...F2.tableaux].sort((a, b) => b.graves - a.graves || b.lignes - a.lignes),
      sensibles2 = l.filter((t) => /sensible|social/.test(t.perso.join())),
      ill = resultats.illisibles || [];
    page(
      "tableaux",
      feuille(
        bouton("lien", "Revenir à la direction", direction, "maison"),
        el("h2", { texte: "La qualité des tableaux" }),
        el("p", { texte: pluriel(l.length, "tableau", "tableaux") + ". Les plus fragiles d’abord. Un clic montre les cases à corriger." }),
        sensibles2.length
          ? el("p", {
              classe: "douce",
              texte:
                pluriel(sensibles2.length, "tableau semble contenir", "tableaux semblent contenir") +
                " des données sensibles ou de situation sociale. Vérifier qui y a accès.",
            })
          : null,
        el(
          "div",
          { classe: "cartes-tableaux" },
          l.map((t) => {
            let r = resultats.find((x3) => x3.chemin === t.chemin);
            return el(
              "article",
              { classe: "carte-tableau" + (t.graves ? " grave" : "") },
              el("h3", { texte: t.nom }),
              el("p", {
                classe: "discret",
                texte: [
                  t.objet,
                  pluriel(t.lignes, "ligne", "lignes"),
                  pluriel(t.colonnes, "colonne", "colonnes"),
                  t.recent ? "date la plus récente : " + court(t.recent) : t.date ? "enregistré le " + court(t.date) : "",
                ]
                  .filter(Boolean)
                  .join(" · "),
              }),
              el(
                "ul",
                { classe: "barres" },
                Object.entries(CRITERES).map(([k, c]) =>
                  el(
                    "li",
                    {},
                    el("span", { texte: c.nom }),
                    el("span", { classe: "barre-fine", "aria-hidden": "true" }, el("i", { style: "width:" + (t.criteres[k] || 0) + "%" })),
                    el("b", { texte: pct(t.criteres[k]) }),
                  ),
                ),
              ),
              el("p", {
                classe: t.graves ? "attention" : "discret",
                texte: t.graves ? pluriel(t.graves, "défaut fausse", "défauts faussent") + " les résultats" : "Aucun défaut qui fausse les résultats",
              }),
              r
                ? bouton("bouton", "Voir le détail", () => detail(t, r.r), null, { "aria-label": "Voir le détail de " + t.nom })
                : note("Détail disponible en relisant le fichier."),
            );
          }),
        ),
        ill.length
          ? el(
              "details",
              { classe: "dossier-sommaire" },
              el("summary", {}, el("strong", { texte: pluriel(ill.length, "fichier écarté", "fichiers écartés") })),
              el(
                "ul",
                { classe: "fichiers" },
                ill.map(([c, x3]) =>
                  el("li", { classe: "fichier-ligne" }, el("span", { classe: "fichier-nom" }, el("strong", { texte: c }), el("small", { texte: x3 }))),
                ),
              ),
            )
          : null,
        el(
          "div",
          { classe: "actions" },
          resultats.length
            ? bouton(
                "bouton principal",
                "Les cases à corriger (Excel)",
                () => {
                  (telecharger("Cases a corriger " + nomSur(noms()) + ".csv", anomaliesCsv(resultats), CSV2),
                    annoncer("C’est prêt : la liste est dans les téléchargements."));
                },
                "baisser",
                { id: "cases" },
              )
            : null,
          bouton(
            "bouton",
            "Le dictionnaire des données (Excel)",
            () => {
              (telecharger("Dictionnaire des donnees " + nomSur(noms()) + ".csv", dictionnaireCsv([F2]), CSV2),
                annoncer("C’est prêt : le dictionnaire est dans les téléchargements."));
            },
            "baisser",
          ),
        ),
      ),
    );
  }
  var cases3 = (a) => {
    let c = /^[A-Z]{1,3}$/.test(a.col);
    return a.adr.length
      ? a.adr
          .slice(0, 12)
          .map((n) => (c ? a.col : "ligne ") + n)
          .join(", ") +
          (a.n > 12 ? " et " + (a.n - 12).toLocaleString("fr-FR") + " autres" : "") +
          (!c && a.col ? " (colonnes " + a.col + ")" : "")
      : a.col
        ? "colonne " + a.col
        : "";
  };
  function detail(t, r) {
    let quoi = el(
      "select",
      { classe: "saisie", id: "objet" },
      el("option", { value: "", texte: "Non précisé" }),
      OBJETS_NOMS.map((o) => el("option", { value: o, texte: o })),
    );
    ((quoi.value = t.objet),
      quoi.addEventListener("change", () => {
        ((t.objet = quoi.value), mo(!0), annoncer("Noté : ce choix sert à rapprocher les directions."));
      }));
    let ligne2 = (a) =>
      el(
        "li",
        { classe: "defaut p" + a.poids },
        el(
          "div",
          {},
          el("strong", { texte: REGLES[a.regle][2] }),
          el("span", { classe: "discret", texte: " " + pluriel(a.n, "fois", "fois") }),
          a.dit ? el("p", { texte: a.dit }) : null,
          el("p", { classe: "cases-adr", texte: cases3(a) }),
        ),
        el("p", { classe: "conseil", texte: REGLES[a.regle][3] }),
      );
    page(
      "detail",
      feuille(
        origine === "constat" && encours()
          ? bouton("lien", "Revenir au constat", accueil, "maison")
          : bouton("lien", "Revenir aux tableaux", tableaux, "tableau"),
        el("h2", { texte: t.nom }),
        el("p", { classe: "discret", texte: t.chemin }),
        el("div", { classe: "champ-court" }, el("label", { classe: "etiquette", for: "objet", texte: "De quoi parle ce tableau ?" }), quoi),
        r.generales.length ? section("Le classeur", el("ul", { classe: "defauts" }, r.generales.map(ligne2))) : null,
        r.feuilles.map((f) =>
          section(
            (f.feuille ? "Onglet « " + f.feuille + " »" : "Le tableau") +
              " : " +
              pluriel(f.lignes, "ligne", "lignes") +
              (f.coupee ? " (les premières seulement)" : ""),
            el(
              "div",
              { classe: "mesures" },
              Object.entries(CRITERES).map(([k, c]) => mesure2(c.nom, f.criteres[k], "Part des " + c.dit + ".")),
            ),
            f.anomalies.length ? el("ul", { classe: "defauts" }, f.anomalies.map(ligne2)) : el("p", { texte: "Aucun défaut repéré par les règles." }),
            el(
              "details",
              { classe: "dossier-sommaire" },
              el("summary", {}, el("strong", { texte: "Les colonnes" }), el("span", { classe: "discret", texte: String(f.cols.length) })),
              table(
                ["Colonne", "Titre", "Nature reconnue", "Remplies", "Valeurs différentes", "Personnes"],
                f.cols.map((c) => [
                  c.C,
                  c.titre || "(sans titre)",
                  NATURES_COLONNE[c.nature],
                  Math.round((100 * c.remplies) / f.lignes) + " %",
                  c.distincts.toLocaleString("fr-FR"),
                  PERSO_NOMS[c.perso] || "",
                ]),
                "Colonnes de l’onglet",
              ),
            ),
          ),
        ),
        note("Les règles repèrent des anomalies de forme. Une valeur bien écrite peut être fausse : seule la direction le sait."),
      ),
    );
  }
  function baseEnDetail(b) {
    page(
      "base",
      feuille(
        bouton("lien", "Revenir à la direction", direction, "maison"),
        el("h2", { texte: "La base « " + b.nom + " »" }),
        el(
          "div",
          { classe: "chiffres" },
          [
            [b.n, "tables"],
            [b.colonnes, "colonnes"],
            [b.lignes, "lignes"],
            [b.sensibles, "tables avec des données sensibles ou sociales"],
          ].map(([n, t]) => el("div", { classe: "chiffre" }, el("b", { texte: n.toLocaleString("fr-FR") }), el("span", { texte: t }))),
        ),
        section(
          "Ce que le catalogue montre",
          el(
            "ul",
            { classe: "defauts" },
            Object.entries(CONSTATS_BASE)
              .filter(([k]) => b.constats[k])
              .map(([k, c]) =>
                el(
                  "li",
                  { classe: "defaut p" + c[1] },
                  el("div", {}, el("strong", { texte: c[0] }), el("span", { classe: "discret", texte: " " + b.constats[k].toLocaleString("fr-FR") })),
                  el("p", { classe: "conseil", texte: c[2] }),
                ),
              ),
          ),
        ),
        section(
          "Les tables",
          table(
            ["Table", "Lignes", "Colonnes", "Décrite", "Personnes"],
            b.tables
              .slice(0, 300)
              .map((t) => [
                t.nom,
                t.lignes === null ? "" : t.lignes.toLocaleString("fr-FR"),
                t.cols.length,
                t.decrite ? "Oui" : "Non",
                [...new Set(t.cols.map((c) => PERSO_NOMS[c.perso]).filter(Boolean))].join(", "),
              ]),
            "Tables de la base",
          ),
          b.tables.length > 300 ? note("Les 300 premières sont affichées. Toutes sont dans le dictionnaire des données.") : null,
        ),
      ),
    );
  }
  function essentielles() {
    let proposees = [...new Set(F2.tableaux.map((t) => t.objet).filter(Boolean))].filter((o) => !F2.essentielles.some((e) => e.objet === o)).slice(0, 8),
      zone = el("div", { classe: "essentielles" }),
      champ2 = (e, i2, cle, t, aide2) => {
        let x3 = el("input", { type: "text", classe: "saisie", id: "e" + i2 + cle, maxlength: "200", placeholder: aide2 || "" });
        return (
          (x3.value = e[cle] || ""),
          x3.addEventListener("input", () => {
            ((e[cle] = x3.value.trim()), mo(!0), entete());
          }),
          el("div", {}, el("label", { classe: "etiquette", for: "e" + i2 + cle, texte: t }), x3)
        );
      },
      dessiner = () =>
        zone.replaceChildren(
          ...F2.essentielles.map((e, i2) =>
            el(
              "fieldset",
              { classe: "essentielle" },
              el("legend", { texte: "Donnée " + (i2 + 1) }),
              el(
                "div",
                { classe: "deux-champs" },
                champ2(e, i2, "nom", "Quelle donnée ?", "Exemple : liste des associations aidées"),
                champ2(e, i2, "source", "Où est la bonne version ?", "Logiciel, base ou fichier"),
                champ2(e, i2, "responsable", "Qui en répond ? (fonction, pas de nom)", "Exemple : chef du service sports"),
                champ2(e, i2, "copies", "Où est-elle recopiée ?", "Autres tableaux, autres directions"),
              ),
              bouton(
                "lien",
                "Retirer",
                () => {
                  (F2.essentielles.splice(i2, 1), mo(!0), essentielles());
                },
                null,
                { "aria-label": "Retirer la donnée " + (i2 + 1) },
              ),
            ),
          ),
        ),
      ajouter2 = (nom = "", objet = "") => {
        if (F2.essentielles.length >= 60) return;
        (F2.essentielles.push({ nom, objet, source: "", responsable: "", copies: "", maj: "" }), mo(!0), essentielles());
        let x3 = $("e" + (F2.essentielles.length - 1) + (nom ? "source" : "nom"));
        x3 && x3.focus();
      };
    (page(
      "essentielles",
      feuille(
        bouton("lien", "Revenir à la direction", direction, "maison"),
        el("h2", { texte: "Les données essentielles" }),
        el("p", {
          texte:
            "« Quelles sont les cinq données sans lesquelles le service s’arrête ? » Pour chacune, une seule source fait foi et une seule fonction en répond.",
        }),
        (F2.tresors || []).some((x3) => !F2.essentielles.some((e) => e.nom === titreTresor(x3)))
          ? section(
              "Désignées comme trésors",
              el(
                "div",
                { classe: "pistes", style: "justify-content:flex-start;margin:8px 0 0;max-width:none" },
                F2.tresors.map(titreTresor).filter((n) => !F2.essentielles.some((e) => e.nom === n)).map((n) => bouton("piste", "+ " + n, () => ajouter2(n, ""))),
              ),
            )
          : null,
        proposees.length
          ? section(
              "Repérées dans les tableaux",
              el(
                "div",
                { classe: "pistes", style: "justify-content:flex-start;margin:8px 0 0;max-width:none" },
                proposees.map((o) => bouton("piste", "+ " + o, () => ajouter2(o, o))),
              ),
            )
          : null,
        zone,
        el(
          "div",
          { classe: "actions" },
          bouton("bouton principal", "Ajouter une donnée", () => ajouter2(), "etoile", { id: "ajouter-donnee" }),
          bouton("bouton", "Terminé", direction, "coche"),
        ),
      ),
    ),
      dessiner());
  }
  function sujets() {
    let V2 = vueDe(F2);
    page(
      "sujets",
      feuille(
        bouton("lien", "Revenir à la direction", direction, "maison"),
        el("h2", { texte: "Les dix sujets" }),
        el("p", {
          texte: "Choisir la phrase la plus proche de la réalité, avec un exemple. Une réponse basse n’est pas une mauvaise note : elle dit où aider.",
        }),
        SUJETS.map((s, i2) => {
          let v = V2.niveaux[s.cle],
            d = F2.niveaux[s.cle] || (F2.niveaux[s.cle] = { n: 0, preuve: "" }),
            preuve = el("input", {
              type: "text",
              classe: "saisie",
              id: "preuve-" + s.cle,
              maxlength: "400",
              placeholder: "Un exemple récent, un document, un fait",
            });
          return (
            (preuve.value = d.preuve),
            preuve.addEventListener("input", () => {
              ((d.preuve = preuve.value.trim()), mo(!0));
            }),
            el(
              "fieldset",
              { classe: "etape-prep sujet" },
              el("legend", {}, el("h3", { texte: i2 + 1 + ". " + s.nom })),
              el("p", { texte: s.question }),
              v.preuves.length
                ? el(
                    "ul",
                    { classe: "constats" },
                    v.preuves.map((x3) => el("li", { texte: x3 })),
                  )
                : null,
              el(
                "div",
                { classe: "reponses" },
                s.niveaux.map((t, k) => {
                  let r = el("input", { type: "radio", name: s.cle, id: s.cle + k, value: String(k + 1) });
                  return (
                    (r.checked = d.n === k + 1),
                    r.addEventListener("change", () => {
                      ((d.n = k + 1), mo(!0), entete());
                    }),
                    el(
                      "label",
                      { for: s.cle + k, classe: "reponse" + (!d.n && v.n === k + 1 ? " proposee" : "") },
                      r,
                      el("span", {}, el("b", { texte: k + 1 + ". " }), t, !d.n && v.n === k + 1 ? el("em", { texte: " (proposé par les constats)" }) : null),
                    )
                  );
                }),
              ),
              el("label", { classe: "etiquette", for: "preuve-" + s.cle, texte: "Ce qui le montre" }),
              preuve,
            )
          );
        }),
        section(
          "Notes d’entretien",
          (() => {
            let z = el("textarea", {
              classe: "saisie",
              rows: "5",
              id: "notes",
              maxlength: "4000",
              "aria-label": "Notes d’entretien",
              placeholder: "Des faits et des idées, sans nom de personne.",
            });
            return (
              (z.value = F2.notes),
              z.addEventListener("input", () => {
                ((F2.notes = z.value), mo(!0));
              }),
              z
            );
          })(),
        ),
        el("div", { classe: "actions" }, bouton("bouton principal", "Terminé", direction, "coche")),
        note("Sujets et niveaux adaptés du « Data Maturity Assessment for Government », Royaume-Uni, Open Government Licence v3.0."),
      ),
    );
  }
  async function ajouterFiches(l) {
    let n = 0;
    for (let [, f] of l) {
      let x3 = f.size < 6e7 ? relireFiche(await f.text()) : null;
      x3 && (n++, (fiches = [...fiches.filter((y) => (!y.exemple || x3.exemple) && plierMot(y.direction) !== plierMot(x3.direction)), x3]));
    }
    if (!n) return annoncer("Aucune fiche de cet outil reconnue.");
    (reunir2(), annoncer(pluriel(n, "fiche ajoutée", "fiches ajoutées") + "."));
  }
  var nomEnsemble = "";
  function reunir2() {
    let ouvrir2 = choix("fiches", "Ajouter des fiches", ajouterFiches, { accept: ".json,application/json", ic: "page", classe: "bouton principal" });
    if (!fiches.length)
      return page(
        "ensemble",
        feuille(
          el("h2", { texte: "Réunir les directions" }),
          section(
            "Choisir les fiches",
            el("p", { texte: "Chaque direction étudiée donne une « fiche à réunir ». Les choisir toutes ensemble : elles sont lues sur ce poste." }),
            el("div", { classe: "actions" }, ouvrir2, $("donnees-exemple").textContent ? bouton("bouton", "Voir un exemple", exemple, "grille") : null),
          ),
        ),
      );
    let E = ensemble(fiches),
      D = fiches.map((f) => f.direction || "Sans nom"),
      forts = E.partagees.filter((p) => p.force),
      titre2 = el("input", { type: "text", classe: "saisie", id: "nom-ensemble", maxlength: "120", placeholder: "Exemple : Mairie, janvier 2027" });
    ((titre2.value = nomEnsemble),
      titre2.addEventListener("input", () => {
        nomEnsemble = titre2.value.trim();
      }));
    let dl = (t, n, f, type) =>
      bouton(
        "bouton",
        t,
        () => {
          (telecharger(n, f(), type), annoncer("C’est prêt : le fichier est dans les téléchargements."));
        },
        "baisser",
      );
    page(
      "ensemble",
      feuille(
        el("h2", { texte: "Toutes les directions" }),
        fiches.some((f) => f.exemple) ? el("p", { classe: "douce", texte: "Exemple : trois directions et des données entièrement inventées." }) : null,
        el(
          "div",
          { classe: "chiffres" },
          [
            [fiches.length, "directions"],
            [E.totaux.fichiers, "fichiers, " + volume(E.totaux.octets)],
            [E.totaux.tableaux, "tableaux lus"],
            [E.totaux.tables, "tables de bases"],
            [forts.length, "données tenues à plusieurs endroits"],
            [E.totaux.sensibles, "sources avec des données sensibles ou sociales"],
          ].map(([n, t]) => el("div", { classe: "chiffre" }, el("b", { texte: n.toLocaleString("fr-FR") }), el("span", { texte: t }))),
        ),
        section(
          "Les trésors des directions",
          tresorsDe(fiches).length
            ? el(
                "div",
                {},
                el("p", { texte: "Des données que les agents jugent utiles à d’autres. Un premier inventaire, venu du terrain." }),
                el(
                  "ul",
                  { classe: "tresors-reunis" },
                  tresorsDe(fiches).map(({ x: x3, direction: d, etat: e }) =>
                    el(
                      "li",
                      {},
                      icone("etoile"),
                      el(
                        "div",
                        {},
                        el("strong", { texte: x3.usage || titreTresor(x3) }),
                        el("span", { texte: titreTresor(x3) + ", " + d }),
                        x3.pour.length ? el("p", { classe: "directions" }, pourQui(x3).map((n) => el("span", { texte: n }))) : null,
                        el("small", { texte: e.manque.length ? "Manque : " + e.manque.join(" ; ") : "Prêt à servir" }),
                        e.garde ? el("small", { texte: e.garde }) : null,
                      ),
                    ),
                  ),
                ),
                dl("L’inventaire des trésors (Excel)", "Tresors des directions " + jourIso() + ".csv", () => tresorsCsv(fiches), CSV2),
              )
            : el("p", { texte: "Aucun trésor désigné pour le moment. Dans chaque dossier lu : étape « Révéler les trésors »." }),
        ),
        section(
          "La même donnée, à plusieurs endroits",
          E.partagees.length
            ? el(
                "div",
                { classe: "partagees" },
                E.partagees.slice(0, 20).map((p) =>
                  el(
                    "article",
                    { classe: "partagee" + (p.force ? " forte" : "") },
                    el("h4", { texte: p.objet }),
                    el(
                      "p",
                      { classe: "directions" },
                      p.directions.map((d) => el("span", { texte: d })),
                    ),
                    el("p", { texte: preuveDe(p) + "." }),
                    p.force && p.piste
                      ? el("p", { classe: "discret", texte: "Piste pour la référence : " + p.piste.nom + " (" + p.piste.direction + ")" })
                      : null,
                    el(
                      "details",
                      { classe: "dossier-sommaire" },
                      el("summary", {}, "Voir les " + p.items.length + " sources"),
                      table(
                        ["Source", "Direction", "Lignes", "Identifiant commun", "Date la plus récente"],
                        p.items.map((x3) => [
                          x3.nom,
                          x3.direction,
                          x3.lignes.toLocaleString("fr-FR"),
                          x3.cles.map((c) => c.toUpperCase()).join(", ") || "Aucun",
                          court(x3.recent),
                        ]),
                        "Sources pour " + p.objet,
                      ),
                    ),
                  ),
                ),
              )
            : el("p", { texte: "Aucune donnée commune repérée pour le moment." }),
          note(
            "Le recouvrement se calcule sur des identifiants d’organismes (SIREN, code établissement), jamais sur des personnes. La « piste » suit des critères simples ; la décision revient aux directions.",
          ),
        ),
        E.declarees.length
          ? section(
              "Ce que les directions déclarent",
              el(
                "ul",
                { classe: "fichiers" },
                E.declarees.map((d) =>
                  el(
                    "li",
                    { classe: "fichier-ligne" },
                    el(
                      "span",
                      { classe: "fichier-nom" },
                      el("strong", { texte: d.nom }),
                      d.l.map((e) =>
                        el("small", { texte: e.direction + " : " + (e.source || "source à préciser") + ", " + (e.responsable || "responsable à désigner") }),
                      ),
                    ),
                    el("span", {
                      classe: "etat " + { conflit: "preparer", incomplet: "verifier", net: "pret" }[d.etat],
                      texte: { conflit: "Deux sources", incomplet: "À compléter", net: "Claire" }[d.etat],
                    }),
                  ),
                ),
              ),
            )
          : null,
        sectionsPlanEnsemble(E, D),
        section(
          "Où en est chaque direction",
          table(
            ["Sujet", ...D],
            E.matrice.map((s) => [s.nom, ...s.n.map((n) => [pastilles(n.n, n.dit), el("small", { classe: "sous", texte: n.n ? NIVEAUX2[n.n] : "À voir" })])]),
            "Niveaux par direction",
          ),
          note(
            "Rond plein : confirmé avec la direction. Rond clair : proposé par les constats. Pas de note globale ni de classement : une direction au niveau 1 est une direction à aider.",
          ),
        ),
        section(
          "Le plan d’action commun",
          el(
            "ol",
            { classe: "plan" },
            E.actions
              .slice(0, 14)
              .map((a) =>
                el(
                  "li",
                  {},
                  el(
                    "div",
                    {},
                    el("strong", { texte: a.titre }),
                    el("small", { texte: a.qui }),
                    el("small", { texte: a.par.map((x3) => x3[0] + " : " + x3[1]).join(" · ") }),
                  ),
                  el(
                    "span",
                    { classe: "etiquettes" },
                    el("b", { classe: "u" + a.utilite, texte: UTILE[a.utilite] }),
                    el("span", { texte: "Effort " + EFFORT[a.effort].toLowerCase() }),
                  ),
                ),
              ),
          ),
        ),
        section(
          "Où l’IA pourrait aider",
          table(
            ["Usage", ...D],
            E.usages.map((u) => [
              u.nom,
              ...fiches.map((f) => {
                let x3 = u.par.find((p) => p.direction === f.direction);
                return x3
                  ? [
                      el("span", { classe: "etat " + x3.etat, texte: ETATS2[x3.etat] }),
                      x3.manque.length ? el("small", { classe: "sous", texte: "Manque : " + x3.manque.join(" ; ") }) : "",
                    ]
                  : "–";
              }),
            ]),
            "Usages de l’IA par direction",
          ),
          note("L’outil n’utilise aucune IA : il compare l’état des données aux conditions de chaque usage."),
        ),
        section(
          "Les documents",
          el("label", { classe: "etiquette", for: "nom-ensemble", texte: "Titre de la synthèse" }),
          titre2,
          el(
            "div",
            { classe: "actions" },
            dl("La synthèse (Word)", "Dossiers au clair synthese " + jourIso() + ".docx", () => syntheseWord(E, nomEnsemble, APP_VERSION), WORD3),
            dl("Le catalogue commun (Excel)", "Catalogue des donnees " + jourIso() + ".csv", () => catalogueInspireCsv(fiches.map((f) => ficheEtGeo(f))), CSV2),
            dl("Le catalogue pour les machines (DCAT)", "Catalogue des donnees " + jourIso() + ".jsonld", () => catalogueDcat(fiches.map((f) => ficheEtGeo(f)), nomEnsemble), "application/ld+json"),
            dl("La liste des tableaux et des tables (Excel)", "Tableaux et tables " + jourIso() + ".csv", () => catalogueCsv(E), CSV2),
            dl("Le dictionnaire complet (Excel)", "Dictionnaire des donnees " + jourIso() + ".csv", () => dictionnaireCsv(fiches), CSV2),
          ),
          el("p", { classe: "partie", texte: "Les fiches réunies" }),
          el(
            "ul",
            { classe: "fichiers" },
            fiches.map((f, i2) =>
              el(
                "li",
                { classe: "fichier-ligne" },
                el(
                  "span",
                  { classe: "fichier-nom" },
                  el("strong", { texte: D[i2] }),
                  el("small", { texte: "Fiche du " + court(f.date) + " · " + resumeDirection(f) }),
                ),
                el(
                  "span",
                  { classe: "fichier-actions" },
                  bouton(
                    "lien",
                    "Ouvrir",
                    () => {
                      quitter() && (neuve(relireFiche(JSON.stringify(f))), direction());
                    },
                    null,
                    { "aria-label": "Ouvrir " + D[i2] },
                  ),
                  bouton(
                    "lien",
                    "Retirer",
                    () => {
                      (fiches.splice(i2, 1), reunir2());
                    },
                    null,
                    { "aria-label": "Retirer " + D[i2] },
                  ),
                ),
              ),
            ),
          ),
          el("div", { classe: "actions" }, ouvrir2),
        ),
      ),
    );
  }
  var COEUR = { analyser, auditer };
  function demarrer() {
    (appliquer(),
      (document.documentElement.dataset.couleur = "bleu"),
      $("appli").replaceWith(document.importNode($("page").content, !0)),
      document.querySelectorAll("[data-icone]").forEach((x3) => x3.append(icone(x3.dataset.icone))));
    if (modeAgents()) return demarrerAgents();
    (accueil(),
      $("b-accueil").addEventListener("click", accueil),
      $("b-direction").addEventListener("click", direction),
      $("b-ensemble").addEventListener("click", reunir2),
      $("b-affichage").addEventListener("click", reglages),
      $("b-fin-affichage").addEventListener("click", () => $("d-affichage").close()),
      window.addEventListener("beforeunload", (e) => {
        modifiee && (e.preventDefault(), (e.returnValue = ""));
      }),
      document.addEventListener("dragover", (e) => e.preventDefault()),
      document.addEventListener("drop", async (e) => {
        if ((e.preventDefault(), !/^(accueil|constat|direction)$/.test(vue))) return;
        let x3 = [...e.dataTransfer.items].map((i2) => i2.webkitGetAsEntry && i2.webkitGetAsEntry()).find((i2) => i2 && i2.isDirectory);
        x3 ? recevoir(await fichiersDe(x3)) : annoncer("Déposer un dossier entier.");
      }),
      window.PriseEnMain && aide());
  }
  async function montrerConstat(detaille) {
    S2 && S2.carte && fermerCarte();
    encours() ? vue !== "constat" && afficherConstat() : exempleDossier();
    for (let i2 = 0; i2 < 100 && !$("constat-word"); i2++) await new Promise((f) => setTimeout(f, 100));
    if (detaille) {
      let l = [...document.querySelectorAll(".constat")],
        x3 = l.find((b) => b.dataset.cle === "contraires") || l[0];
      x3 && x3.click();
    }
  }
  function aide() {
    window.PriseEnMain.init({
      appli: "dossiers-au-clair",
      nom: "Dossiers au clair",
      accueilAuto: !1,
      version: APP_VERSION,
      bouton: "#barre",
      referent: "à désigner",
      suppleant: "à désigner",
      confidentialite: "L’outil fonctionne sur le poste, sans Internet. Il lit les fichiers choisis et n’en modifie aucun.",
      accueil: {
        intro: "Moins chercher, mieux servir. On commence par un dossier.",
        duree: "1 minute",
        idees: [
          { titre: "Choisir un dossier", texte: "L’outil lit tout, en quelques secondes ou quelques minutes." },
          { titre: "Nettoyer", texte: "Une carte guide, arrêt par arrêt." },
          { titre: "Ranger, révéler", texte: "Le même rangement pour tous, et les données qui rendraient service à d’autres." },
        ],
      },
      etapes: [
        {
          cible: "#gauche",
          titre: "Quatre étapes",
          texte:
            "<p>Nettoyer, ranger, révéler les trésors, en parler. Dessous, ce qu’il faut voir d’abord. « Voir tout le constat » montre le reste. Sans dossier ouvert, la visite prend un exemple inventé.</p>",
          avant: () => montrerConstat(),
        },
        {
          cible: "#droite",
          titre: "Le détail",
          texte: "<p>Pourquoi c’est gênant, quoi faire, et où. La liste complète sort en Excel.</p>",
          avant: () => montrerConstat(!0),
        },
        {
          cible: "#droite",
          titre: "La carte du nettoyage",
          texte: "<p>Un quartier : un dossier. Un bâtiment : un fichier. « Démarrer » conduit d’un arrêt au suivant, et dit quoi faire à chacun.</p>",
          avant: async () => {
            (await montrerConstat(), S2 && !S2.carte && $("vers-carte") && ouvrirCarte());
          },
        },
        {
          cible: "#droite",
          titre: "Où tout ranger",
          texte: "<p>Trois étapes, et la liste courte de ce qu’il faut déplacer. À gauche, les dossiers d’aujourd’hui. À droite, demain. « Ranger ailleurs » corrige une proposition.</p>",
          avant: async () => {
            (await montrerConstat(), choisir("plan", !0));
          },
        },
        {
          cible: "#droite",
          titre: "Révéler les trésors",
          texte: "<p>Choisir deux ou trois données qui serviraient à d’autres, dire à qui et pour quoi. L’outil montre ce qui leur manque pour être prêtes.</p>",
          avant: async () => {
            (await montrerConstat(), choisir("tresors", !0));
          },
        },
        {
          cible: ".cadre-pied",
          titre: "Et ensuite",
          texte: "<p>Le constat en Word, ou un autre dossier à lire.</p>",
          avant: () => montrerConstat(),
        },
      ],
      guide: [
        {
          titre: "L’essentiel",
          intro: "Un dossier, un constat, un entretien.",
          html: "<ol><li>Choisir un dossier. Quatre étapes s’affichent à gauche, et dessous, ce qu’il faut voir d’abord.</li><li>« Nettoyer » : la carte guide, arrêt par arrêt.</li><li>« Ranger » : la liste courte de ce qu’il faut déplacer.</li><li>« Révéler les trésors » : deux ou trois données qui serviraient à d’autres.</li><li>« En parler » : donner un nom à la direction, prendre la trame d’entretien, rencontrer la direction, compléter les données essentielles et les dix sujets.</li><li>Enregistrer la fiche à réunir.</li></ol><p>Quand plusieurs fiches existent : à l’accueil, « Autres possibilités », puis « Réunir les directions ».</p>",
        },
        {
          titre: "À quoi cela sert",
          intro: "Des dossiers en ordre, pour mieux rendre le service.",
          html: "<ul><li><strong>Continuité.</strong> Un collègue est absent, le dossier avance quand même.</li><li><strong>Égalité.</strong> Même question, même réponse, d’un site à l’autre.</li><li><strong>Respect des personnes.</strong> Ce qu’un habitant confie reste à l’abri.</li><li><strong>Mémoire.</strong> Des années après, une personne peut encore faire valoir ses droits.</li></ul><p>Ce sont des valeurs du service public. La loi dit que l’administration respecte l’égalité (code des relations entre le public et l’administration, article L100-2), et que les archives servent aussi à justifier les droits des personnes (code du patrimoine, article L211-2).</p>",
        },
        {
          titre: "La carte du nettoyage",
          intro: "Aller droit aux dossiers à traiter, dans le bon ordre.",
          html: "<p>Depuis le constat, étape 1, « Nettoyer ». Chaque quartier est un dossier, chaque bâtiment un fichier. La couleur dit quoi faire ; un quartier vert n’a plus rien à traiter.</p><ol><li>« Démarrer » : l’outil propose dix arrêts, le plus urgent d’abord. « Régler le trajet » change l’ordre et le nombre.</li><li>À chaque arrêt : « Copier l’adresse du dossier », la coller dans l’Explorateur, faire le nettoyage, revenir, « C’est fait ». Perdu sur la carte ? « Recentrer ».</li><li>À l’arrivée, relire le dossier : la carte se met à jour.</li></ol><p>L’outil ne supprime rien : le geste reste dans l’Explorateur. L’avancement est gardé sur ce poste, sans aucun nom de fichier. La « Feuille de route (Word) » donne les mêmes arrêts sur papier.</p><p>Au clavier : les flèches déplacent la carte, + et − zooment, 0 montre tout.</p>",
        },
        {
          titre: "Révéler les trésors",
          intro: "Montrer ce qui a de la valeur, et pour qui.",
          html: "<p>Une administration tient chaque jour des listes qui rendraient service ailleurs. Seuls les agents qui les connaissent peuvent le dire.</p><ol><li>Choisir deux ou trois données, parmi les idées de l’outil ou d’autres.</li><li>Dire à qui elles serviraient, et pour quoi.</li><li>Regarder ce qui manque : un défaut à corriger, un responsable à désigner, un accès à préciser.</li></ol><p>Les réponses partent dans la fiche à réunir. « Réunir les directions » en fait un inventaire : c’est là que se voient les services à inventer.</p><p>L’outil ne propose pas les tableaux sensibles, et prévient quand une donnée contient des informations sur des personnes.</p>",
        },
        {
          titre: "Où tout ranger",
          intro: "Le même rangement pour tous, et peu de choses à déplacer.",
          html: "<p><strong>Une dizaine de grands dossiers par agent.</strong> Neuf sont communs à tous les services : la vie du service, les factures, le personnel… Les autres sont ceux de la mission, un ou deux. Le nom d’une direction peut changer, le rangement reste.</p><p><strong>Dans chaque sous-dossier, les mêmes quatre tiroirs.</strong> Règles et modèles, En cours, Tableaux de suivi, Terminé. L’emplacement dit si un document est valable.</p><p><strong>On ne déménage pas tout.</strong> Ce qui n’a pas changé depuis trois ans reste où il est, en lecture seule. L’outil compte seulement ce qui sert encore.</p><h4>D’où viennent les propositions</h4><p>Des noms des fichiers et des dossiers, puis des premières lignes des documents Word quand le nom ne dit rien. « À relire » : un seul indice. Un dossier d’affaire reste toujours entier. L’outil ne déplace rien.</p><h4>Pour les agents</h4><p>Le mémo d’une page à afficher, et la page « Où ranger ? » : taper un mot donne la place. Elle propose aussi un entraînement avec dix documents. Si beaucoup se trompent au même endroit, changer le nom dans le plan.</p><h4>Changer le plan</h4><p>« Voir tout le plan commun », prendre le plan en Excel, le modifier, le recharger, puis « Refaire l’outil avec ce plan » : tout le monde reçoit le même.</p>",
        },
        {
          titre: "Les fiches de catalogue",
          intro: "Savoir ce qui existe, qui en répond, qui peut s’en servir.",
          html: "<p>La méthode vient d’INSPIRE, la directive européenne sur les données géographiques : chaque jeu de données porte une fiche avec un titre, un identifiant, un responsable, des dates, une qualité et des conditions d’accès. L’outil l’étend à tous les tableaux.</p><p>Quatre réponses à écrire : à quoi il sert, qui en répond, son rythme et qui peut le consulter. L’outil propose, le responsable décide.</p><p>Le catalogue sort en Excel, et au format DCAT que lisent les portails de données et les logiciels.</p><p>Il aide aussi à tenir le répertoire des principaux documents, que chaque administration doit publier et mettre à jour chaque année (code des relations entre le public et l’administration, article L322-6).</p>",
        },
        {
          titre: "Lire les pourcentages",
          intro: "Cinq critères, une part sans défaut.",
          html: "<ul><li><strong>Complet</strong> : les cases attendues sont remplies.</li><li><strong>Juste</strong> : dates possibles, codes et clés de contrôle corrects.</li><li><strong>Cohérent</strong> : la même information s’écrit de la même façon.</li><li><strong>Sans doublon</strong> : chaque ligne n’existe qu’une fois.</li><li><strong>Compréhensible</strong> : chaque colonne a un titre clair.</li></ul><p>99 % sur 1 000 cases, c’est encore dix cases à revoir.</p><p>Une valeur bien écrite peut être fausse : l’outil vérifie la forme, la direction vérifie le sens.</p>",
        },
        {
          titre: "Pour la DSI",
          intro: "Les relevés en lecture seule.",
          html: "<p>Le kit contient un script PowerShell pour les serveurs de fichiers et une requête par type de base : SQL Server, Oracle, PostgreSQL. Ils lisent des noms, des tailles, des dates et des comptages. Aucune ligne de table ni aucun document n’est ouvert.</p><p>Un nom de fichier peut citer une personne : le relevé reste sur le réseau interne, dans un dossier réservé.</p>",
        },
        {
          titre: "Le pouls et l’univers collectivités",
          intro: "Ce que l’outil comprend d’emblée d’une mairie, d’une intercommunalité, d’un Département.",
          html: "<p><strong>Le pouls</strong> dit de quoi parle le dossier, et les sujets en hausse. Un sujet est en hausse s’il reçoit au moins cinq pièces en un an, moitié plus que l’année d’avant, et plus vite que le reste. L’outil compte des fichiers, jamais le travail d’une personne.</p><p><strong>L’univers collectivités</strong> connaît les missions, les sigles et les mots de tous les jours : « cantine » et « restauration scolaire » vont au même endroit. Il se règle en bas du pouls : automatique, allumé, éteint. Éteint, il reste les neuf dossiers communs.</p><p>Ses mots viennent de délibérations publiques et des tableaux de tri des Archives. Ils ont été relevés avant, puis relus. L’outil ne va rien chercher.</p><p>« Qui s’en charge ? » donne un repère, avec l’article de loi et la date du relevé. Ce n’est pas un avis juridique : la loi change, l’outil non.</p>",
        },
        {
          titre: "Et l’IA ?",
          intro: "L’outil fonctionne sans. Voici tout ce qu’il faut savoir.",
          html: "<p>L’outil a été fabriqué avec l’aide d’une IA. Il fonctionne sans : des règles et des comptages, sur ce poste. Aucun fichier n’est envoyé.</p><p>Des dossiers en ordre servent d’abord aux équipes et aux habitants, avec ou sans IA.</p><p>Un dossier en ordre compte aussi si une IA doit le lire un jour : elle répondrait avec ce qu’elle y trouve. Cette question revient au pilotage. Elle a son volet, fermé au départ : « Affichage », puis « Volet pilotage ». « Toutes les directions » la montre aussi.</p>",
        },
        {
          titre: "Avant de commencer",
          intro: "Trois précautions.",
          html: "<ul><li>Prévenir la direction et lui dire à quoi sert la démarche.</li><li>Demander l’avis du délégué à la protection des données.</li><li>Ne jamais utiliser les résultats pour évaluer des personnes.</li></ul>",
        },
      ],
    });
  }
  demarrer();
})();
