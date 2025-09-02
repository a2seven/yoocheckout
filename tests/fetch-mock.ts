export interface MockResponse {
    status: number;
    data: any;
}

export interface MockConfig {
    method: string;
    url: string;
    response: MockResponse;
}

class FetchMock {
    private mocks: MockConfig[] = [];
    private originalFetch: typeof global.fetch;

    constructor() {
        this.originalFetch = global.fetch;
    }

    public setup() {
        global.fetch = this.mockFetch.bind(this);
    }

    public restore() {
        global.fetch = this.originalFetch;
        this.mocks = [];
    }

    public onPost(url: string, _data?: any): MockResponseBuilder {
        return new MockResponseBuilder('POST', url, this.mocks);
    }

    public onGet(url: string): MockResponseBuilder {
        return new MockResponseBuilder('GET', url, this.mocks);
    }

    public onDelete(url: string): MockResponseBuilder {
        return new MockResponseBuilder('DELETE', url, this.mocks);
    }

    private async mockFetch(input: RequestInfo | URL, options?: RequestInit): Promise<Response> {
        const url = input.toString();
        const method = options?.method || 'GET';

        const mock = this.mocks.find(m =>
            m.method === method && url.includes(m.url)
        );

        if (!mock) {
            throw new Error(`No mock found for ${method} ${url}`);
        }

        const response = new Response(JSON.stringify(mock.response.data), {
            status: mock.response.status,
            statusText: mock.response.status === 200 ? 'OK' : 'Error',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        return Promise.resolve(response);
    }
}

class MockResponseBuilder {
    constructor(
        private method: string,
        private url: string,
        private mocks: MockConfig[]
    ) {}

    public reply(status: number, data: any): void {
        this.mocks.push({
            method: this.method,
            url: this.url,
            response: { status, data }
        });
    }
}

export { FetchMock };
