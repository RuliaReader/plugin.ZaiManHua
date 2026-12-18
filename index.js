const userConfig = window.Rulia.getUserConfig()

let authorization = false;

if (userConfig.authorization) {
	authorization = userConfig.authorization;
}

async function setMangaListFilterOptions() {
	try {
		let result = [{
				label: '主题',
				name: 'theme',
				options: []
			},
			{
				label: '受众',
				name: 'audience',
				options: []
			},
			{
				label: '状态',
				name: 'status',
				options: []
			},
			{
				label: '地域',
				name: 'area',
				options: []
			},
			{
				label: '排序',
				name: 'sortType',
				options: [{
					label: '更新',
					value: 1
				}, {
					label: '人气',
					value: 2
				}]
			}
		]
		if (authorization) {
			result[0].options.unshift({
				label: '书架',
				value: 'bookshelf'
			})
			result[0].options.unshift({
				label: '最近更新',
				value: 'update'
			})
		}

		const filterUrl = 'https://m.zaimanhua.com/api/app/v1/comic/filter/classify?_v=15';
		const filterRawResponse = await window.Rulia.httpRequest({
			url: filterUrl,
			method: 'GET'
		});
		const filterResponse = JSON.parse(filterRawResponse);
		for (let item of filterResponse.data.classifyList[0].list) {
			result[0].options.push({
				label: item.tagName,
				value: item.tagId
			})
		}
		for (let item of filterResponse.data.classifyList[1].list) {
			result[1].options.push({
				label: item.tagName,
				value: item.tagId
			})
		}
		for (let item of filterResponse.data.classifyList[2].list) {
			result[2].options.push({
				label: item.tagName,
				value: item.tagId
			})
		}
		for (let item of filterResponse.data.classifyList[3].list) {
			result[3].options.push({
				label: item.tagName,
				value: item.tagId
			})
		}
		window.Rulia.endWithResult(result);
	} catch (error) {
		window.Rulia.endWithResult([])
	}
}

async function getMangaListByBookshelf(page, pageSize) {
	const url = 'https://m.zaimanhua.com/api/app/v1/comic/sub/list?status=0&firstLetter=&page=' + page.toString() +
		'&size=' + pageSize.toString() + '&_v=15';
	try {
		const rawResponse = await window.Rulia.httpRequest({
			url: url,
			method: 'GET',
			headers: {
				'Authorization': authorization
			}
		});
		const response = JSON.parse(rawResponse);
		let result = {
			list: []
		}

		for (let manga of response.data.subList) {
			let comic = {
				title: manga.title,
				url: 'https://manhua.zaimanhua.com/details/' + manga.id,
				coverUrl: manga.cover
			}
			result.list.push(comic);
		}
		window.Rulia.endWithResult(result);
	} catch (error) {
		window.Rulia.endWithException(error.message);
	}
}

async function getMangaListByUpdate(page, pageSize) {

	const url = 'https://manhua.zaimanhua.com/api/v1/comic2/update_list';
	try {
		const payload = new URLSearchParams({});
		payload.append('page', page.toString());
		payload.append('size', pageSize.toString());
		const rawResponse = await window.Rulia.httpRequest({
			url: url,
			method: 'GET',
			headers: {
				'Authorization': authorization
			},
			payload: payload.toString()
		});
		const response = JSON.parse(rawResponse);
		let result = {
			list: []
		}
		for (let manga of response.data.comicList) {
			let comic = {
				title: manga.name,
				url: 'https://manhua.zaimanhua.com/details/' + manga.id,
				coverUrl: manga.cover
			}
			result.list.push(comic);
		}
		window.Rulia.endWithResult(result);
	} catch (error) {
		window.Rulia.endWithException(error.message);
	}
}

async function getMangaListByCategory(page, pageSize, filterOptions) {
	if (filterOptions.theme == 'bookshelf') {
		return await getMangaListByBookshelf(page, pageSize);
	} else if (filterOptions.theme == 'update') {
		return await getMangaListByUpdate(page, pageSize);
	} else {
		const url = 'https://m.zaimanhua.com/api/app/v1/comic/filter/list';
		try {
			const payload = new URLSearchParams({});
			payload.append('page', page.toString());
			payload.append('size', pageSize.toString());
			if (filterOptions.theme) {
				payload.set('theme', filterOptions.theme);
			}

			if (filterOptions.audience) {
				payload.set('cate', filterOptions.audience);
			}

			if (filterOptions.status) {
				payload.set('status', filterOptions.status);
			}

			if (filterOptions.area) {
				payload.set('zone', filterOptions.area);
			}

			if (filterOptions.sortType) {
				payload.set('sortType', filterOptions.sortType);
			}

			const rawResponse = await window.Rulia.httpRequest({
				url: url,
				method: 'GET',
				payload: payload.toString()
			});
			const response = JSON.parse(rawResponse);
			let result = {
				list: []
			}
			for (let manga of response.data.comicList) {
				let comic = {
					title: manga.name,
					url: 'https://manhua.zaimanhua.com/details/' + manga.id,
					coverUrl: manga.cover
				}
				result.list.push(comic);
			}
			window.Rulia.endWithResult(result);
		} catch (error) {
			window.Rulia.endWithException(error.message);
		}
	}
}

async function getMangaListBySearching(page, pageSize, keyword) {
	const url = 'https://m.zaimanhua.com/api/app/v1/search/index';
	try {
		const payload = new URLSearchParams({
			source: 0,
			_v: 15
		});

		payload.append('page', page.toString());
		payload.append('size', pageSize.toString());
		payload.set('keyword', keyword.toString());

		const rawResponse = await window.Rulia.httpRequest({
			url: url,
			method: 'GET',
			payload: payload.toString()
		});

		const response = JSON.parse(rawResponse);

		let result = {
			list: []
		}

		for (let manga of response.data.list) {
			let comic = {
				title: manga.title,
				url: 'https://manhua.zaimanhua.com/details/' + manga.id,
				coverUrl: manga.cover
			}
			result.list.push(comic);
		}

		window.Rulia.endWithResult(result);
	} catch (error) {
		window.Rulia.endWithException(error.message);
	}
}

async function getMangaList(page, pageSize, keyword, rawFilterOptions) {
	if (keyword) {
		return await getMangaListBySearching(page, pageSize, keyword);
	} else {
		return await getMangaListByCategory(page, pageSize, JSON.parse(rawFilterOptions));
	}
	window.Rulia.endWithResult(result);
}
async function getMangaData(dataPageUrl) {
	let id = dataPageUrl.match(/details\/(\d+)/)[1];
	const url = 'https://m.zaimanhua.com/api/app/v1/comic/detail/' + id.toString();
	try {
		const payload = new URLSearchParams({
			_v: 15,
		});
		const options = {
			url: url,
			method: 'GET',
			payload: payload.toString(),
			headers: {
				'Authorization': authorization
			}
		};
		
		const rawResponse = await window.Rulia.httpRequest(options);
		const response = JSON.parse(rawResponse);
		if (!response.data || !response.data.data) {
			window.Rulia.endWithException(response.errmsg || '获取漫画详情失败喵~');
			return;
		}
		if (!response.data.data.chapters || !response.data.data.chapters[0] || !response.data.data.chapters[0]
			.data || response.data.data.chapters[0].data.length === 0) {
			window.Rulia.endWithException('该漫画需要登录后才能阅读哇，请在插件设置中配置有效的Authorization值哟！(❁´◡`❁)');
			return;
		}
		let result = {
			title: response.data.data.title,
			description: (response.data.data.authors || []).map(item => item.tag_name).join('/') + ' · ' +
				(response.data.data.status || []).map(item => item.tag_name).join('/') + ' · ' +
				response.data.data.description,
			coverUrl: response.data.data.cover,
			chapterList: response.data.data.chapters[0].data.reverse().map(chapter => ({
				title: chapter.chapter_title,
				url: 'https://m.zaimanhua.com/pages/comic/page?comic_id=' + id + '&chapter_id=' +
					chapter.chapter_id
			}))
		}
		window.Rulia.endWithResult(result);
	} catch (error) {
		window.Rulia.endWithException(error.message);
	}
}

async function getChapterImageList(chapterUrl) {
	try {
		const params = new URL(chapterUrl).searchParams;
		const comic_id = params.get('comic_id');
		const chapter_id = params.get('chapter_id');
		const url = 'https://m.zaimanhua.com/api/app/v1/comic/chapter/' + comic_id + '/' + chapter_id;
		const payload = new URLSearchParams({
			_v: 15
		});
		const rawResponse = await window.Rulia.httpRequest({
			url,
			method: 'GET',
			headers: {
				'Authorization': authorization
			},
			payload: payload.toString()
		});
		const response = JSON.parse(rawResponse);

		if (response.data.data.canRead == false) {
			window.Rulia.endWithException('用户权限不足喵!请提升用户等级喵!（￣︶￣)↗　');
		}

		const pageUrls = response.data.data.page_url || [];

		const promises = pageUrls.map(url =>
			new Promise(resolve => {
				const img = new Image();
				img.onload = img.onerror = () => {
					resolve({
						url,
						width: img.width,
						height: img.height
					});
				};
				img.src = url;
			})
		);
		const result = await Promise.all(promises);
		window.Rulia.endWithResult(result);
	} catch (error) {
		window.Rulia.endWithException(error.message);
	}
}

async function getImageUrl(path) {
	window.Rulia.endWithResult(path);
}