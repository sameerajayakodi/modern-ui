export interface ChannelInterface {
    id: number;
    channel_name: string;
    medium: 'SMS' | 'DATA';
    trans_unicode: number;
    trans_non_unicode: number;
    promo_unicode: number;
    promo_non_unicode: number;
    sms_count: number;
    data_config?: DataChannelInterface
}

interface DataChannelInterface {
    dialog_config: string;
    mobitel_config: string;
    hutch_config: string;
    airtel_config: string;
    lankabell_config: string;
}