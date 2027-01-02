import { memo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { Inventory } from "@/types/dto";
import { levels } from "@/lib/stock";
const colors = ["#179673", "#f2af42", "#ed705b"];
function Chart({
  stats,
  filter,
}: {
  stats: Inventory;
  filter: (index: number) => void;
}) {
  // Dùng cùng bộ lọc cho lát cắt và chú giải để mở đúng danh sách sản phẩm.
  const top = stats.top;
  const counts = [
    stats.total - stats.low - stats.empty,
    stats.low,
    stats.empty,
  ];
  // Ghép số lượng từ API với nhãn theo thứ tự còn hàng, sắp hết và hết hàng.
  const groups = levels.map((name, i) => ({ name, value: counts[i] }));
  return (
    <div className="visuals">
      <section className="card plot">
        <h2>Tồn kho cao nhất</h2>
        <p className="muted">Theo số lượng từng mặt hàng</p>
        {top.length ? (
          <div className="bars">
            <ul className="sr-only" aria-label="Chi tiết tồn kho">
              {top.map(p => <li key={p.id}>{p.name} · {p.stock} đơn vị</li>)}
            </ul>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top}
                layout="vertical"
                margin={{ right: 42, left: 0, top: 2, bottom: 0 }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="var(--edge)"
                  strokeDasharray="4 5"
                />
                <XAxis type="number" hide domain={[0, "dataMax"]} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  width={126}
                  tick={{ fontSize: 12, fill: "var(--ink)" }}
                  interval={0}
                  tickFormatter={(v) =>
                    v.length > 19 ? v.slice(0, 17) + "…" : v
                  }
                />
                <Tooltip
                  cursor={{ fill: "var(--bg)" }}
                  contentStyle={{
                    background: "var(--paper)",
                    borderColor: "var(--edge)",
                    borderRadius: 10,
                  }}
                  itemStyle={{ color: "var(--ink)" }}
                />
                <Bar
                  dataKey="stock"
                  name="Tồn kho"
                  barSize={15}
                  radius={[0, 6, 6, 0]}
                  isAnimationActive={false}
                >
                  {top.map((p, i) => (
                    <Cell
                      key={p.id}
                      fill={
                        [
                          "#08785c",
                          "#169573",
                          "#34ad84",
                          "#5abe94",
                          "#83cf9f",
                          "#a6dba9",
                        ][i]
                      }
                    />
                  ))}
                  <LabelList
                    dataKey="stock"
                    position="right"
                    offset={9}
                    fill="var(--ink)"
                    fontSize={12}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="muted p-8">Chưa có số liệu tồn kho.</p>
        )}
      </section>
      <section className="card plot">
        <h2>Tình trạng kho</h2>
        <p className="muted">Sắp hết khi còn từ 1 đến 5 đơn vị</p>
        <div className="stock-ring">
          <PieChart width={144} height={144}>
            <Pie
              data={groups.filter((g) => g.value)}
              dataKey="value"
              innerRadius={51}
              outerRadius={66}
              startAngle={90}
              endAngle={-270}
              stroke="var(--paper)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {groups
                .filter((g) => g.value)
                .map((g) => (
                  <Cell key={g.name} fill={colors[levels.indexOf(g.name)]}
                    cursor="pointer" onClick={() => filter(levels.indexOf(g.name))} />
                ))}
            </Pie>
          </PieChart>
          <div>
            <strong>{stats.total}</strong>mặt hàng
          </div>
        </div>
        {groups.map((g, i) => (
          <button className="legend" key={g.name} onClick={() => filter(i)}>
            <i style={{ background: colors[i] }} />
            {g.name}
            <span className="muted text-xs">
              {stats.total ? (100 * g.value / stats.total).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) : 0}%
            </span>
            <b>{g.value}</b>
          </button>
        ))}
      </section>
    </div>
  );
}
export default memo(Chart);
