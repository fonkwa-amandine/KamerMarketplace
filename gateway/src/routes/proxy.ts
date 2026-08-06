import { Router, Request, Response, NextFunction } from 'express';
import axios, { AxiosRequestConfig } from 'axios';
import { config } from '../config';
import { logger } from '../lib/logger';

const router = Router();

/**
 * Generic proxy handler.
 * Strips the /api prefix, forwards to Spring Boot,
 * and injects inter-service headers so Spring Boot
 * knows the request came from our trusted gateway.
 */
async function proxy(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const targetUrl = `${config.springBootUrl}${req.path}`;

    const axiosConfig: AxiosRequestConfig = {
      method: req.method as any,
      url: targetUrl,
      params: req.query,
      data: ['POST', 'PUT', 'PATCH'].includes(req.method) ? req.body : undefined,
      headers: {
        'Content-Type': 'application/json',
        // Inter-service secret — Spring Boot verifies this
        'X-Internal-Secret': config.interServiceSecret,
        // Pass through the verified Firebase identity so Spring Boot
        // doesn't need Firebase Admin itself
        ...(req.uid && { 'X-User-Id': req.uid }),
        ...(req.userPhone && { 'X-User-Phone': req.userPhone }),
      },
      // Don't throw on 4xx — pass them through to the client
      validateStatus: () => true,
      timeout: 10000,
    };

    const response = await axios(axiosConfig);
    res.status(response.status).json(response.data);
  } catch (err: any) {
    logger.error('Proxy error', { path: req.path, error: err.message });
    next(err);
  }
}

export default router;
export { proxy };
