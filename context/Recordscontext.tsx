import React, { createContext, useContext, useMemo, useState, JSX } from 'react';
import { VanRecord } from '../types/navigation';

type RecordsContextType = {
  records: VanRecord[];
  addRecord: (record: VanRecord) => void;
  clearRecords: () => void;
};

const RecordsContext = createContext<RecordsContextType | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export function RecordsProvider({ children }: Props): JSX.Element {
  const [records, setRecords] = useState<VanRecord[]>([]);

  const addRecord = (record: VanRecord) => {
    setRecords((prev) => [record, ...prev]);
  };

  const clearRecords = () => {
    setRecords([]);
  };

  const value = useMemo(
    () => ({
      records,
      addRecord,
      clearRecords,
    }),
    [records]
  );

  return (
    <RecordsContext.Provider value={value}>
      {children}
    </RecordsContext.Provider>
  );
}

export function useRecords(): RecordsContextType {
  const context = useContext(RecordsContext);

  if (!context) {
    throw new Error('useRecords must be used inside RecordsProvider');
  }

  return context;
}