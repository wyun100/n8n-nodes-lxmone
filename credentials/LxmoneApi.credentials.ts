import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class LxmoneApi implements ICredentialType {
	name = 'lxmoneApi';

	displayName = 'lxmone.xyz API';

	documentationUrl = 'https://lxmone.xyz/docs/';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your lxmone.xyz API key. Create one at https://lxmone.xyz/register',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://lxmone.xyz',
			description:
				'Base origin for the lxmone.xyz API (default https://lxmone.xyz; /v1 is appended automatically for generation endpoints)',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "").replace(/\\/v1$/i, "")}}',
			url: '/api/v1/docs/model-catalog?lang=en',
			method: 'GET',
		},
	};
}
