import { PrismaClient } from '@prisma/client';
import { PrismaMssql } from '@prisma/adapter-mssql';
import sql from 'mssql';
import logger from '../utils/logger.js';

const log = logger('LeaveCalendar');

const connectionString = process.env.DATABASE_URL || 'sqlserver://localhost:1433';

// Parse the Prisma connection string to the format mssql expects
const [hostPart, ...paramParts] = connectionString.replace('sqlserver://', '').split(';');
let server = hostPart;
let port = 1433;
if (hostPart.includes(':')) {
  const parts = hostPart.split(':');
  server = parts[0];
  port = parseInt(parts[1], 10);
}

const config = {
  server,
  port,
  options: {}
};

paramParts.forEach(part => {
  if (!part) return;
  const [key, val] = part.split('=');
  const lowerKey = key.toLowerCase();
  if (lowerKey === 'database') config.database = val;
  else if (lowerKey === 'user') config.user = val;
  else if (lowerKey === 'password') config.password = val;
  else if (lowerKey === 'encrypt') config.options.encrypt = val === 'true';
  else if (lowerKey === 'trustservercertificate') config.options.trustServerCertificate = val === 'true';
});

const pool = new sql.ConnectionPool(config);
const adapter = new PrismaMssql(pool);
const prisma = new PrismaClient({ adapter });

const STATUS_ACTIVE = 1;

export const getByKey = async (id) => {
  log.info('GetByKey started', { id });

  const record = await prisma.hrmLeaveCalendar.findFirst({
    where: { LeaveCalendarId: id },
  });

  log.info('GetByKey completed', { id, found: !!record });
  return record;
};


export const saveData = async (body, currentId, companyId) => {
  log.info('SaveData started', { userId: currentId, companyId });

  const { LeaveCode, LeaveName, FromDate, ToDate, StatusCd = STATUS_ACTIVE, Description = null } = body;

  // Validation — mirrors .NET ValidateSave
  const errors = [];
  if (!LeaveCode) errors.push('LeaveCode is required');
  if (!LeaveName) errors.push('LeaveName is required');
  if (!FromDate)  errors.push('FromDate is required');
  if (!ToDate)    errors.push('ToDate is required');
  if (errors.length) throw new Error(errors.join(', '));

  const record = await prisma.hrmLeaveCalendar.create({
    data: {
      LeaveCode,
      LeaveName,
      FromDate:    new Date(FromDate),
      ToDate:      new Date(ToDate),
      StatusCd,
      Description,
      CompanyId:   companyId,
      CreateBy:    currentId,
      CreateDate:  new Date(),
      IsDeleted:   false,
    },
  });

  log.info('SaveData completed', { userId: currentId, companyId, LeaveCalendarId: record.LeaveCalendarId });
  return record;
};

export const updateData = async (body, currentId, companyId) => {
  log.info('UpdateData started', { userId: currentId, companyId });

  const { LeaveCalendarId, LeaveCode, LeaveName, FromDate, ToDate, StatusCd, Description = null } = body;

  // Validation
  const errors = [];
  if (!LeaveCalendarId) errors.push('LeaveCalendarId is required');
  if (!LeaveCode)       errors.push('LeaveCode is required');
  if (!LeaveName)       errors.push('LeaveName is required');
  if (!FromDate)        errors.push('FromDate is required');
  if (!ToDate)          errors.push('ToDate is required');
  if (errors.length) throw new Error(errors.join(', '));

  const updated = await prisma.hrmLeaveCalendar.update({
    where: { LeaveCalendarId },
    data: {
      LeaveCode,
      LeaveName,
      FromDate:   new Date(FromDate),
      ToDate:     new Date(ToDate),
      StatusCd,
      Description,
      CompanyId:  companyId,
      ModifyBy:   currentId,
      ModifyDate: new Date(),
    },
  });

  log.info('UpdateData completed', { userId: currentId, companyId, LeaveCalendarId });
  return !!updated;
};

export const deleteData = async (id, currentId) => {
  log.info('DeleteData started', { id, userId: currentId });

  const updated = await prisma.hrmLeaveCalendar.update({
    where: { LeaveCalendarId: id },
    data: {
      IsDeleted:  true,
      DeleteBy:   currentId,
      DeleteDate: new Date(),
    },
  });

  log.info('DeleteData completed', { id, userId: currentId, success: !!updated });
  return !!updated;
};

export const list = async (companyId, isInactiveLoad = false) => {
  log.info('List started', { companyId, isInactiveLoad });

  const records = await prisma.hrmLeaveCalendar.findMany({
    where: {
      IsDeleted: false,
      StatusCd:  STATUS_ACTIVE,
      CompanyId: companyId,
    },
    orderBy: { CreateDate: 'desc' },
  });

  log.info('List completed', { companyId, count: records.length });
  return records;
};

export const listPagination = async (paramFilter, companyId) => {
  const { search = '', filterList = [], offset = 0, limit = 10 } = paramFilter;
  log.info('ListPagination started', { companyId, search, offset, limit });

  // Build the base where clause
  const where = {
    IsDeleted: false,
    CompanyId: companyId,
  };

  // Search — mirrors .NET: LeaveCode LIKE '%search%' OR LeaveName LIKE '%search%'
  if (search) {
    where.OR = [
      { LeaveCode: { contains: search } },
      { LeaveName: { contains: search } },
    ];
  }

  // Date filters — mirrors .NET filterList
  if (filterList?.length > 0) {
    for (const item of filterList) {
      const val = new Date(item.attributeValue);
      if (item.attributeName === 'CAST(FromDate AS DATE)') {
        where.OR = [
          ...(where.OR || []),
          { FromDate: { gte: val } },
          { ToDate:   { gte: val } },
        ];
      } else if (item.attributeName === 'CAST(ToDate AS DATE)') {
        where.OR = [
          ...(where.OR || []),
          { ToDate:   { lte: val } },
          { FromDate: { lte: val } },
        ];
      }
    }
  }

  const [records, totalCount] = await prisma.$transaction([
    prisma.hrmLeaveCalendar.findMany({
      where,
      orderBy: { CreateDate: 'desc' },
      skip: offset,
      take: limit,
    }),
    prisma.hrmLeaveCalendar.count({ where }),
  ]);

  log.info('ListPagination completed', { companyId, count: records.length, totalCount });
  return { data: records, totalCount };
};

export const listSearch = async (search = '', companyId) => {
  log.info('ListSearch started', { companyId, search });

  const where = {
    IsDeleted: false,
    StatusCd:  STATUS_ACTIVE,
    CompanyId: companyId,
  };

  if (search) {
    where.OR = [
      { LeaveCode: { contains: search } },
      { LeaveName: { contains: search } },
    ];
  }

  const records = await prisma.hrmLeaveCalendar.findMany({ where });
  log.info('ListSearch completed', { companyId, count: records.length });
  return records;
};

export const listCustomized = async (companyId) => {
  log.info('ListCustomized started', { companyId });

  const records = await prisma.hrmLeaveCalendar.findMany({
    where: { CompanyId: companyId },
  });

  log.info('ListCustomized completed', { companyId, count: records.length });
  return records;
};
