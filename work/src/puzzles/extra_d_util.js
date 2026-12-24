// 担当dの型で使う小さな道具（画面は幅330px・高さ約260px以内、操作の箱は44px以上）
export const CSS = `<style>
.xd{font-family:"Zen Kaku Gothic New",sans-serif;max-width:330px}
.xd .row{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0}
.xd .t{min-width:44px;height:44px;display:inline-grid;place-items:center;border:1px solid var(--line,#ccc);border-radius:8px;background:var(--box,#fff);font-size:20px;font-family:"Zen Old Mincho",serif;box-sizing:border-box}
.xd .s{min-width:30px;height:30px;font-size:16px;border-radius:6px}
.xd .lbl{font-size:12px;color:var(--sub,#666)}
.xd input[type=range]{width:100%;height:44px;margin:2px 0}
.xd .btn{min-width:44px;min-height:44px;padding:0 12px;border:1px solid var(--line,#ccc);border-radius:8px;background:var(--box,#fff);font-size:14px;color:inherit;cursor:pointer}
</style>`;
export const wrap = inner => `<div class="xd">${CSS}${inner}</div>`;
// 文字のますを並べる（答えの桁数の目安）
export const slots = n => `<div class="row">${[...Array(n).keys()].map(() => '<span class="t"></span>').join('')}</div>`;
export const NUM = ['①', '②', '③', '④', '⑤', '⑥'];
export const countUnique = a => new Set(a).size;
