import React from 'react';

const MenuDetailsPage = async ({ params }: { params: Promise<{ id: string }> }) => { 
    const {id} = await params;
    console.log(id);
    return (
        <div>
            Menu Details Page
        </div>
    );
};

export default MenuDetailsPage;