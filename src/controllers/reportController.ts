import type { Request, Response } from 'express';
import { ReportService } from '../services/reportService';
import { jsonSafe } from '../utils/serialize';

const service = new ReportService();
const uid = (req: Request) => req.authUser!.id;
const optionalQueryString = (value: unknown) => String(value || '') || undefined;

export async function summary(req: Request, res: Response) {
  const data = await service.summary(
    uid(req),
    optionalQueryString(req.query.startDate),
    optionalQueryString(req.query.endDate),
  );
  res.json({ success: true, data: jsonSafe(data) });
}

export async function daily(req: Request, res: Response) {
  const data = await service.dailyReport(
    uid(req),
    optionalQueryString(req.query.startDate),
    optionalQueryString(req.query.endDate),
  );
  res.json({ success: true, data: jsonSafe(data) });
}

export async function monthly(req: Request, res: Response) {
  res.json({ success: true, data: jsonSafe(await service.monthly(uid(req))) });
}

export async function categories(req: Request, res: Response) {
  const data = await service.categories(
    uid(req),
    optionalQueryString(req.query.startDate),
    optionalQueryString(req.query.endDate),
  );
  res.json({ success: true, data: jsonSafe(data) });
}

export async function budget(req: Request, res: Response) {
  res.json({ success: true, data: jsonSafe(await service.budget(uid(req))) });
}

export async function pace(req: Request, res: Response) {
  res.json({ success: true, data: jsonSafe(await service.pace(uid(req))) });
}
