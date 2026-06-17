process.loadEnvFile()
interface GeocodingRes {
    lat: number
    lon: number
}
interface WeatherInfo {
        main: {
            temp: number,
            feels_like: number,
        }
        sys: {
            sunrise: number,
            sunset: number,
        }
        
        
        clouds: {all: number},
        wind: {speed: number}
        weather: [{
            main: string
            description: string
        }],

    }

interface HandleError {
    title: string
    error?: unknown
}
interface HistoryEntry {
    info: string
    fromCache: boolean
    date: Date
}
interface ForecastItem {
    dt: number;
    dt_txt: string;
    main: {
        temp: number;
        feels_like: number;
        humidity: number;
    };
    weather: [{
        main: string;
        description: string;
    }];
    wind: {
        speed: number;
    };
    clouds: {
        all: number;
    };
}
interface ForecastResponse {
    list: ForecastItem[];
    city: {
        name: string;
        country: string;
    };
}
function handleError(data:HandleError):null {
    console.error(`Error in ${data.title} `, data.error)
    return null
}

class WeatherExplorer{
    private apiKey = process.env.API_key
    private weatherCache = new Map<string, WeatherInfo>();
    private history: HistoryEntry[] = []
    private async getCoordinates(cityName: string): Promise<GeocodingRes | null> {
        try {
            const response = await fetch(`http://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=20&appid=${this.apiKey}`)
            if (response.ok) {
                const result:GeocodingRes[] = await response.json()
                const coords = result[0]
                if (!coords) {
                    return handleError({title: `getCoordinates city: ${cityName} is not found`})
                }
                return coords
            }else{
            return handleError({title: "getCoordinates response not ok"})
            }
        } catch (error) {
            return handleError({title: "getCoordinates try/catch", error})
        }
    }
    private async fetchWeather(data: GeocodingRes): Promise<WeatherInfo | null>{
        try {
            
            const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${data.lat}&lon=${data.lon}&units=metric&lang=en&appid=${this.apiKey}`)
            
            if (response.ok) {
                const result: WeatherInfo = await response.json()
                return result
            }else{
                return handleError({title: "Weather response not ok"})
            }
        } catch (error) {
            return handleError({title: "getWeather try/catch", error})
        }
    }
    async getWeather (cityName: string): Promise<WeatherInfo | null> {
        const cache = this.weatherCache.get(cityName)
        if (cache) {
            this.pushInHistory({info: `getWeather: ${cityName}`, fromCache: true})
            return cache
        }
        const coordinates = await this.getCoordinates(cityName)
        if (coordinates === null) {
            return null
        }
        const weather = await this.fetchWeather(coordinates)
        if (weather === null) {
            return null
        }
        this.pushInHistory({info: `getWeather: ${cityName}`, fromCache: false})
        this.weatherCache.set(cityName, weather) 
        return weather
    }
    private pushInHistory(entry: Omit<HistoryEntry, "date">) {
        this.history.push({...entry, date: new Date()})
    }
    getHistory() {
        return this.history
    }
    async getMany(cityArr:string[]):Promise<(WeatherInfo | null)[]>{
        const promises = cityArr.map(el=>this.getWeather(el))
        return await Promise.all(promises)
    }
    clearCache(){
        this.weatherCache.clear()
    }
    private async fetchFiveDaysForecast (data: GeocodingRes): Promise<ForecastResponse | null> {
        try {
            const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${data.lat}&lon=${data.lon}&units=metric&lang=en&appid=${this.apiKey}`)
            if (response.ok) {
                const result: ForecastResponse = await response.json()
                return result
            }else{
                return handleError({title: "fetchFiveDaysForecast response not ok"})
            }
        } catch (error) {
            return handleError({title: "5 Days forecast try/catch error", error: error})
        }
    }
    async getFiveDaysForecast(cityName: string): Promise<ForecastResponse | null>  {
        const coordinates = await this.getCoordinates(cityName)
        if (coordinates === null) {
            return null
        }
        return this.fetchFiveDaysForecast(coordinates)
    }
    }
const explorer = new WeatherExplorer
await explorer.getWeather("London")
await explorer.getFiveDaysForecast("London")