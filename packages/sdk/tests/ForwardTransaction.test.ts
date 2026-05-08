import {
  forwardTransaction,
  AndroidTransaction,
  IOSTransaction,
  ProductType,
} from '../src/ForwardTransaction';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';
import { Platform } from 'react-native';

jest.mock('../src/native', () => {
  const { mockNativeBridge } =
    jest.requireActual<typeof import('./__mocks__/nativeBridge')>(
      './__mocks__/nativeBridge',
    );
  return mockNativeBridge;
});

describe('ForwardTransaction', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('AndroidTransaction class', () => {
    describe('constructor', () => {
      it('should create an AndroidTransaction with all required fields', () => {
        const money = { value: 9.99, currency: 'USD' };
        const transaction = new AndroidTransaction(
          'test_token_123',
          money,
          ProductType.INAPP,
        );

        expect(transaction.token).toBe('test_token_123');
        expect(transaction.money).toEqual(money);
        expect(transaction.productType).toBe(ProductType.INAPP);
      });

      it('should create AndroidTransaction with SUBS product type', () => {
        const money = { value: 19.99, currency: 'EUR' };
        const transaction = new AndroidTransaction(
          'sub_token',
          money,
          ProductType.SUBS,
        );

        expect(transaction.productType).toBe(ProductType.SUBS);
      });

      it('should store money object reference', () => {
        const money = { value: 4.99, currency: 'GBP' };
        const transaction = new AndroidTransaction(
          'token',
          money,
          ProductType.INAPP,
        );

        expect(transaction.money).toBe(money);
      });
    });
  });

  describe('IOSTransaction class', () => {
    describe('constructor', () => {
      it('should create an IOSTransaction with transactionId and quantity', () => {
        const transaction = new IOSTransaction('ios_txn_456', 5);

        expect(transaction.transactionId).toBe('ios_txn_456');
        expect(transaction.quantity).toBe(5);
      });

      it('should create IOSTransaction with quantity 1', () => {
        const transaction = new IOSTransaction('single_purchase', 1);

        expect(transaction.quantity).toBe(1);
      });

      it('should handle numeric quantity values', () => {
        const transaction = new IOSTransaction('multi_purchase', 100);

        expect(typeof transaction.quantity).toBe('number');
        expect(transaction.quantity).toBe(100);
      });
    });
  });

  describe('ProductType enum', () => {
    it('should have INAPP value', () => {
      expect(ProductType.INAPP).toBe('INAPP');
    });

    it('should have SUBS value', () => {
      expect(ProductType.SUBS).toBe('SUBS');
    });
  });

  describe('forwardTransaction', () => {
    describe('iOS platform', () => {
      beforeEach(() => {
        (Platform as { OS: string }).OS = 'ios';
      });

      it('should call native bridge with iOS transaction data', async () => {
        const transaction = new IOSTransaction('ios_txn_123', 3);

        await forwardTransaction('com.example.product', transaction);

        expect(
          mockNativeBridge.forwardTransaction,
        ).toHaveBeenCalledTimes(1);
        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'com.example.product',
          'ios_txn_123',
          '3',
          null,
          null,
          null,
          null,
        );
      });

      it('should convert quantity to string', async () => {
        const transaction = new IOSTransaction('txn_456', 10);

        await forwardTransaction('product.id', transaction);

        const callArgs =
          mockNativeBridge.forwardTransaction.mock.calls[0];
        expect(callArgs[2]).toBe('10');
        expect(typeof callArgs[2]).toBe('string');
      });

      it('should throw error when AndroidTransaction is provided on iOS', async () => {
        const money = { value: 9.99, currency: 'USD' };
        const transaction = new AndroidTransaction(
          'android_token',
          money,
          ProductType.INAPP,
        );

        await expect(
          forwardTransaction('product.id', transaction),
        ).rejects.toThrow('IOSTransaction is required for forwarding iOS trasaction');
      });

      it('should return void on success', async () => {
        const transaction = new IOSTransaction('txn_success', 1);

        const result = await forwardTransaction('product.id', transaction);

        expect(result).toBeUndefined();
      });

      it('should handle native errors and throw JustTrackError', async () => {
        const transaction = new IOSTransaction('txn_error', 1);
        const nativeError = new Error('Native iOS error');

        mockNativeBridge.forwardTransaction.mockRejectedValueOnce(
          nativeError,
        );

        await expect(
          forwardTransaction('product.id', transaction),
        ).rejects.toThrow(JustTrackError);

        mockNativeBridge.forwardTransaction.mockRejectedValueOnce(
          nativeError,
        );

        await expect(
          forwardTransaction('product.id', transaction),
        ).rejects.toThrow('Native iOS error');
      });

      it('should handle quantity of 0', async () => {
        const transaction = new IOSTransaction('zero_quantity', 0);

        await forwardTransaction('product.id', transaction);

        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'product.id',
          'zero_quantity',
          '0',
          null,
          null,
          null,
          null,
        );
      });
    });

    describe('Android platform', () => {
      beforeEach(() => {
        (Platform as { OS: string }).OS = 'android';
      });

      it('should call native bridge with Android transaction data', async () => {
        const money = { value: 9.99, currency: 'USD' };
        const transaction = new AndroidTransaction(
          'android_token_123',
          money,
          ProductType.INAPP,
        );

        await forwardTransaction('com.example.product', transaction);

        expect(
          mockNativeBridge.forwardTransaction,
        ).toHaveBeenCalledTimes(1);
        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'com.example.product',
          null,
          null,
          'android_token_123',
          '9.99',
          'USD',
          ProductType.INAPP,
        );
      });

      it('should convert money value to string', async () => {
        const money = { value: 15.99, currency: 'EUR' };
        const transaction = new AndroidTransaction(
          'token',
          money,
          ProductType.SUBS,
        );

        await forwardTransaction('product.id', transaction);

        const callArgs =
          mockNativeBridge.forwardTransaction.mock.calls[0];
        expect(callArgs[4]).toBe('15.99');
        expect(typeof callArgs[4]).toBe('string');
      });

      it('should handle INAPP product type', async () => {
        const money = { value: 4.99, currency: 'GBP' };
        const transaction = new AndroidTransaction(
          'inapp_token',
          money,
          ProductType.INAPP,
        );

        await forwardTransaction('product.inapp', transaction);

        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'product.inapp',
          null,
          null,
          'inapp_token',
          '4.99',
          'GBP',
          ProductType.INAPP,
        );
      });

      it('should handle SUBS product type', async () => {
        const money = { value: 29.99, currency: 'CAD' };
        const transaction = new AndroidTransaction(
          'subs_token',
          money,
          ProductType.SUBS,
        );

        await forwardTransaction('product.subscription', transaction);

        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'product.subscription',
          null,
          null,
          'subs_token',
          '29.99',
          'CAD',
          ProductType.SUBS,
        );
      });

      it('should throw error when IOSTransaction is provided on Android', async () => {
        const transaction = new IOSTransaction('ios_txn', 5);

        await expect(
          forwardTransaction('product.id', transaction),
        ).rejects.toThrow('AndroidTransaction is required for forwarding Android trasaction');
      });

      it('should return void on success', async () => {
        const money = { value: 0.99, currency: 'USD' };
        const transaction = new AndroidTransaction(
          'token',
          money,
          ProductType.INAPP,
        );

        const result = await forwardTransaction('product.id', transaction);

        expect(result).toBeUndefined();
      });

      it('should handle native errors and throw JustTrackError', async () => {
        const money = { value: 9.99, currency: 'USD' };
        const transaction = new AndroidTransaction(
          'error_token',
          money,
          ProductType.INAPP,
        );
        const nativeError = new Error('Native Android error');

        mockNativeBridge.forwardTransaction.mockRejectedValueOnce(
          nativeError,
        );

        await expect(
          forwardTransaction('product.id', transaction),
        ).rejects.toThrow(JustTrackError);

        mockNativeBridge.forwardTransaction.mockRejectedValueOnce(
          nativeError,
        );

        await expect(
          forwardTransaction('product.id', transaction),
        ).rejects.toThrow('Native Android error');
      });

      it('should handle decimal money values', async () => {
        const money = { value: 123.456, currency: 'JPY' };
        const transaction = new AndroidTransaction(
          'decimal_token',
          money,
          ProductType.INAPP,
        );

        await forwardTransaction('product.id', transaction);

        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'product.id',
          null,
          null,
          'decimal_token',
          '123.456',
          'JPY',
          ProductType.INAPP,
        );
      });

      it('should handle zero value money', async () => {
        const money = { value: 0, currency: 'USD' };
        const transaction = new AndroidTransaction(
          'free_token',
          money,
          ProductType.INAPP,
        );

        await forwardTransaction('free.product', transaction);

        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledWith(
          'free.product',
          null,
          null,
          'free_token',
          '0',
          'USD',
          ProductType.INAPP,
        );
      });
    });

    describe('cross-platform validation', () => {
      it('should handle different product IDs across platforms', async () => {
        (Platform as { OS: string }).OS = 'ios';
        const iosTransaction = new IOSTransaction('ios_txn', 1);
        await forwardTransaction('ios.bundle.product', iosTransaction);

        (Platform as { OS: string }).OS = 'android';
        const money = { value: 9.99, currency: 'USD' };
        const androidTransaction = new AndroidTransaction(
          'android_token',
          money,
          ProductType.INAPP,
        );
        await forwardTransaction(
          'com.android.product',
          androidTransaction,
        );

        expect(mockNativeBridge.forwardTransaction).toHaveBeenCalledTimes(
          2,
        );
      });
    });
  });
});
