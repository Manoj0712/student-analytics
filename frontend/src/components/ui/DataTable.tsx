import type { ReactNode } from 'react';

export const DataTable = ({ columns, rows }: { columns: string[]; rows: ReactNode[][] }) => (
  <div className="table-wrap">
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column}>{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length ? (
          rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length} className="muted">
              No records yet
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

